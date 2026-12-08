// Turns database rows into the shapes the screens already use, and back.
// Plain functions with no app code, so they are easy to test.

import type { FulfillmentType, Order, OrderStatus, PaymentOption } from '@/data/orders';
import type { CartLine } from '@/lib/order-rules';

export const WEEKDAY_PLURAL = [
  'Sundays',
  'Mondays',
  'Tuesdays',
  'Wednesdays',
  'Thursdays',
  'Fridays',
  'Saturdays',
];

/** What the store screens need to know about the signed-in store. */
export type StoreInfo = {
  name: string;
  address: string;
  repName: string;
  /** Delivery area name, e.g. "East County"; empty when none is set yet. */
  area: string;
  routeDayName: string;
  /** Weekdays the rep delivers to this store's area (0 = Sunday). */
  routeWeekdays: number[];
  /** True when the owner lets this store pay on delivery / at pickup. */
  payLaterAllowed: boolean;
};

export type StoreRow = {
  legal_name: string;
  dba: string | null;
  address: string;
  city: string;
  pay_options: string[];
  delivery_areas: { name: string; route_weekday: number } | null;
  rep: { full_name: string } | null;
};

export function storeFromRow(r: StoreRow): StoreInfo {
  const area = r.delivery_areas;
  return {
    name: r.dba || r.legal_name,
    address: [r.address, r.city].filter(Boolean).join(', '),
    repName: r.rep?.full_name || 'Your Nono José rep',
    area: area?.name ?? '',
    routeDayName: area ? WEEKDAY_PLURAL[area.route_weekday] : 'No route day yet',
    routeWeekdays: area ? [area.route_weekday] : [],
    payLaterAllowed: r.pay_options.includes('pay_later'),
  };
}

export type OrderRow = {
  id: string;
  number: number;
  fulfillment: FulfillmentType;
  fulfill_on: string; // YYYY-MM-DD
  status: OrderStatus;
  payment_option: PaymentOption;
  payment_status: 'unpaid' | 'paid' | 'refunded';
  total_cents: number;
  placed_at: string;
  order_items?: { product_id: string; quantity: number }[];
};

/** "2026-12-04" as local midnight (not UTC), matching how the screens build days. */
export function dayFromIso(s: string): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** A local day as "2026-12-04". */
export function isoDay(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function orderFromRow(r: OrderRow): Order {
  return {
    id: r.id,
    number: String(r.number),
    lines: (r.order_items ?? []).map((i) => ({ productId: i.product_id, qty: i.quantity })),
    fulfillment: r.fulfillment,
    date: dayFromIso(r.fulfill_on),
    status: r.status,
    payment: r.payment_option,
    paid: r.payment_status === 'paid',
    totalCents: r.total_cents,
    placedAt: new Date(r.placed_at),
  };
}

export const toRpcLines = (lines: CartLine[]) =>
  lines.filter((l) => l.qty > 0).map((l) => ({ product_id: l.productId, quantity: l.qty }));

/**
 * The database's rule messages are already plain English ("Orders need at
 * least 50 empanadas…"); pass those through. Anything else gets a calm
 * general message.
 */
export function orderError(e: { message?: string; code?: string } | null | undefined): string {
  const m = e?.message ?? '';
  if (e?.code === 'P0001' || e?.code === 'P0002' || e?.code === '42501') return m;
  if (/network|fetch/i.test(m))
    return 'Can’t reach Nono José right now. Check your connection and try again.';
  return 'That didn’t go through. Try again, or call your Nono José rep.';
}
