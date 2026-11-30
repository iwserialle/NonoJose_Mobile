import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

import { SAMPLE_ORDERS, type Order } from '@/data/orders';

type Orders = {
  orders: Order[];
  /** Orders still to come, soonest first. */
  upcoming: Order[];
  /** Finished or canceled orders, newest first. */
  previous: Order[];
  place: (o: Omit<Order, 'id' | 'number' | 'status' | 'placedAt'>) => Order;
  /** Changes an order that has not been prepared yet (Change order). */
  update: (id: string, changes: Partial<Omit<Order, 'id' | 'number'>>) => void;
  byId: (id: string) => Order | undefined;
};

const OrdersContext = createContext<Orders | null>(null);

const DONE = new Set(['completed', 'canceled']);

export function OrdersProvider({
  children,
  initial = SAMPLE_ORDERS,
}: {
  children: ReactNode;
  initial?: Order[];
}) {
  const [orders, setOrders] = useState<Order[]>(initial);
  const value = useMemo<Orders>(() => {
    const upcoming = orders
      .filter((o) => !DONE.has(o.status))
      .sort((a, b) => a.date.getTime() - b.date.getTime());
    const previous = orders
      .filter((o) => DONE.has(o.status))
      .sort((a, b) => b.date.getTime() - a.date.getTime());
    return {
      orders,
      upcoming,
      previous,
      place: (o) => {
        const n = 1043 + orders.length - SAMPLE_ORDERS.length;
        const order: Order = {
          ...o,
          id: `o-${n}`,
          number: String(n),
          status: 'placed',
          placedAt: new Date(),
        };
        setOrders((prev) => [...prev, order]);
        return order;
      },
      update: (id, changes) =>
        setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, ...changes } : o))),
      byId: (id) => orders.find((o) => o.id === id),
    };
  }, [orders]);
  return <OrdersContext.Provider value={value}>{children}</OrdersContext.Provider>;
}

export function useOrders() {
  const o = useContext(OrdersContext);
  if (!o) throw new Error('useOrders must be used inside OrdersProvider');
  return o;
}
