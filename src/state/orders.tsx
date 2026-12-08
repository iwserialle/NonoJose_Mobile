import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { SAMPLE_ORDERS, SAMPLE_STORE, type Order } from '@/data/orders';
import {
  isoDay,
  orderError,
  orderFromRow,
  storeFromRow,
  toRpcLines,
  type OrderRow,
  type StoreInfo,
  type StoreRow,
} from '@/lib/backend';
import { supabase } from '@/lib/supabase';
import { useSession } from '@/state/session';

type NewOrder = Omit<Order, 'id' | 'number' | 'status' | 'placedAt' | 'paid' | 'totalCents'> & {
  /** Shown right away; the database works out the real total. */
  totalCents: number;
};

/** A result the checkout can show: the order, or a plain-English reason it failed. */
export type OrderResult = { order: Order } | { error: string };

type Orders = {
  /** The signed-in store's details (area, route day, payment options). */
  store: StoreInfo;
  orders: Order[];
  /** Orders still to come, soonest first. */
  upcoming: Order[];
  /** Finished or canceled orders, newest first. */
  previous: Order[];
  /** True while orders are first loading from the database. */
  loading: boolean;
  /** Set when loading failed. */
  loadError: string | null;
  place: (o: NewOrder) => Promise<OrderResult>;
  /** Changes an order that has not been prepared yet (Change order). */
  update: (id: string, o: NewOrder) => Promise<OrderResult>;
  byId: (id: string) => Order | undefined;
  refresh: () => Promise<void>;
};

const OrdersContext = createContext<Orders | null>(null);

const DONE = new Set(['completed', 'canceled']);

const ORDER_COLUMNS =
  'id, number, fulfillment, fulfill_on, status, payment_option, payment_status, total_cents, placed_at, order_items(product_id, quantity)';

export function OrdersProvider({
  children,
  initial = SAMPLE_ORDERS,
}: {
  children: ReactNode;
  initial?: Order[];
}) {
  const { user } = useSession();
  // Real store logins read and write the database; test logins use sample data.
  const storeId = user?.source === 'server' ? user.storeId : undefined;
  const live = !!(supabase && storeId);

  const [orders, setOrders] = useState<Order[]>(live ? [] : initial);
  const [store, setStore] = useState<StoreInfo>(SAMPLE_STORE);
  const [loading, setLoading] = useState(live);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Reads the store and its orders; returns what to show (or why it failed).
  const load = useCallback(async () => {
    if (!supabase || !storeId) return null;
    try {
      const [s, o] = await Promise.all([
        supabase
          .from('stores')
          .select(
            'legal_name, dba, address, city, pay_options, delivery_areas(name, route_weekday), rep:profiles!stores_rep_id_fkey(full_name)',
          )
          .eq('id', storeId)
          .single(),
        supabase
          .from('orders')
          .select(ORDER_COLUMNS)
          .eq('store_id', storeId)
          .order('fulfill_on', { ascending: false })
          .limit(100),
      ]);
      if (s.error || o.error) return { error: orderError(s.error ?? o.error) };
      return {
        store: storeFromRow(s.data as unknown as StoreRow),
        orders: (o.data as unknown as OrderRow[]).map(orderFromRow),
      };
    } catch (e) {
      return { error: orderError({ message: e instanceof Error ? e.message : String(e) }) };
    }
  }, [storeId]);

  const apply = useCallback((r: Awaited<ReturnType<typeof load>>) => {
    if (!r) return;
    if ('error' in r) setLoadError(r.error ?? null);
    else {
      setStore(r.store);
      setOrders(r.orders);
      setLoadError(null);
    }
    setLoading(false);
  }, []);

  const refresh = useCallback(async () => apply(await load()), [load, apply]);

  useEffect(() => {
    let on = true;
    load().then((r) => on && apply(r));
    return () => {
      on = false;
    };
  }, [load, apply]);

  const value = useMemo<Orders>(() => {
    const upcoming = orders
      .filter((o) => !DONE.has(o.status))
      .sort((a, b) => a.date.getTime() - b.date.getTime());
    const previous = orders
      .filter((o) => DONE.has(o.status))
      .sort((a, b) => b.date.getTime() - a.date.getTime());

    // The database's answer replaces the local copy of that order.
    const keep = (order: Order) =>
      setOrders((prev) => [...prev.filter((x) => x.id !== order.id), order]);

    /** Saves through the database, then reads the order back with its items. */
    const save = async (
      call: PromiseLike<{ data: unknown; error: { message?: string; code?: string } | null }>,
    ): Promise<OrderResult> => {
      try {
        const { data, error } = await call;
        if (error || !data) return { error: orderError(error) };
        const id = (data as { id: string }).id;
        const back = await supabase!.from('orders').select(ORDER_COLUMNS).eq('id', id).single();
        if (back.error) return { error: orderError(back.error) };
        const order = orderFromRow(back.data as unknown as OrderRow);
        keep(order);
        return { order };
      } catch (e) {
        return { error: orderError({ message: e instanceof Error ? e.message : String(e) }) };
      }
    };

    return {
      store,
      orders,
      upcoming,
      previous,
      loading,
      loadError,
      refresh,
      byId: (id) => orders.find((o) => o.id === id),
      place: async (o) => {
        if (live) {
          return save(
            supabase!.rpc('place_order', {
              p_store_id: storeId,
              p_fulfillment: o.fulfillment,
              p_day: isoDay(o.date),
              p_lines: toRpcLines(o.lines),
              p_payment: o.payment,
            }),
          );
        }
        const n = 1043 + orders.length - SAMPLE_ORDERS.length;
        const order: Order = {
          ...o,
          id: `o-${n}`,
          number: String(n),
          status: 'placed',
          // Sample data: card orders count as paid (test mode, nothing is charged).
          paid: o.payment === 'card',
          placedAt: new Date(),
        };
        keep(order);
        return { order };
      },
      update: async (id, o) => {
        if (live) {
          return save(
            supabase!.rpc('change_order', {
              p_order_id: id,
              p_lines: toRpcLines(o.lines),
              p_fulfillment: o.fulfillment,
              p_day: isoDay(o.date),
              p_payment: o.payment,
            }),
          );
        }
        const prev = orders.find((x) => x.id === id);
        if (!prev) return { error: 'Order not found.' };
        const order: Order = { ...prev, ...o, paid: o.payment === 'card' };
        keep(order);
        return { order };
      },
    };
  }, [orders, store, loading, loadError, refresh, live, storeId]);
  return <OrdersContext.Provider value={value}>{children}</OrdersContext.Provider>;
}

export function useOrders() {
  const o = useContext(OrdersContext);
  if (!o) throw new Error('useOrders must be used inside OrdersProvider');
  return o;
}
