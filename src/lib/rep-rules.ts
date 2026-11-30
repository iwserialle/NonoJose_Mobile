import { WHOLESALE_RULES } from '@/lib/order-rules';

export type StoreStatus = 'active' | 'at_risk' | 'inactive';

/** Days without an order before a store counts as at risk, then inactive. */
export const AT_RISK_AFTER_DAYS = 14;
export const INACTIVE_AFTER_DAYS = 30;

/** Active up to 14 days since the last order, at risk up to 30, then inactive. */
export function storeStatus(daysSinceLastOrder: number | null): StoreStatus {
  if (daysSinceLastOrder === null) return 'active'; // just signed up
  if (daysSinceLastOrder <= AT_RISK_AFTER_DAYS) return 'active';
  if (daysSinceLastOrder <= INACTIVE_AFTER_DAYS) return 'at_risk';
  return 'inactive';
}

export const STORE_STATUS_LABEL: Record<StoreStatus, string> = {
  active: 'Active',
  at_risk: 'At risk',
  inactive: 'Inactive',
};

export function countByStatus(days: (number | null)[]): Record<StoreStatus, number> {
  const out = { active: 0, at_risk: 0, inactive: 0 };
  for (const d of days) out[storeStatus(d)] += 1;
  return out;
}

/** "today", "yesterday", "5 days ago". */
export function daysAgo(n: number): string {
  if (n <= 0) return 'today';
  if (n === 1) return 'yesterday';
  return `${n} days ago`;
}

export type PayMethod = 'tap' | 'cash' | 'check' | 'invoice';

export type Stop = {
  id: string;
  storeName: string;
  city: string;
  orderNumber: number;
  qty: number;
  /** Paid by card when the order was placed. */
  prepaid: boolean;
  /** Set once the rep records payment at the stop. */
  collectedBy?: PayMethod;
  deliveredAt?: Date;
};

export const amountDueCents = (s: Stop) =>
  s.prepaid || s.collectedBy ? 0 : s.qty * WHOLESALE_RULES.pricePerEmpanadaCents;

export function routeTotals(stops: Stop[]) {
  return {
    stops: stops.length,
    empanadas: stops.reduce((n, s) => n + s.qty, 0),
    toCollectCents: stops.reduce((n, s) => n + amountDueCents(s), 0),
  };
}

/** The first stop not yet delivered. */
export const nextStop = (stops: Stop[]) => stops.find((s) => !s.deliveredAt);

/** One Google Maps link with every stop not yet delivered, in route order. */
export function mapsUrl(origin: string, stops: Stop[]): string {
  const left = stops.filter((s) => !s.deliveredAt).map((s) => `${s.storeName}, ${s.city}, CA`);
  if (left.length === 0) return 'https://www.google.com/maps';
  const q = new URLSearchParams({ api: '1', origin, destination: left[left.length - 1] });
  if (left.length > 1) q.set('waypoints', left.slice(0, -1).join('|'));
  return `https://www.google.com/maps/dir/?${q.toString()}`;
}

export const PAY_METHOD_LABEL: Record<PayMethod, string> = {
  tap: 'Tap to Pay',
  cash: 'Cash',
  check: 'Check',
  invoice: 'Invoice sent',
};

/** Today if it is a route day, otherwise the next one. */
export function nextRouteDay(now: Date, weekdays: number[]): Date {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  for (let i = 0; i < 7; i++) {
    if (weekdays.includes(d.getDay())) return d;
    d.setDate(d.getDate() + 1);
  }
  return d;
}
