// The wholesale order rules, as pure functions with no app code in them, so
// the server can run exactly the same checks later (see the backend plan,
// "Rules the server enforces"). Price, minimum and lead time are settings
// Admin will change on the server; these are the approved defaults.

export const WHOLESALE_RULES = {
  pricePerEmpanadaCents: 200,
  minEmpanadas: 100,
  leadTimeHours: 48,
} as const;

export type Rules = { pricePerEmpanadaCents: number; minEmpanadas: number; leadTimeHours: number };

export type CartLine = { productId: string; qty: number };
export type PricedProduct = { id: string; priceCents: number; countsTowardMinimum: boolean };

export function empanadaCount(lines: CartLine[], products: PricedProduct[]): number {
  return lines.reduce((sum, l) => {
    const p = products.find((x) => x.id === l.productId);
    return p?.countsTowardMinimum ? sum + l.qty : sum;
  }, 0);
}

export function subtotalCents(lines: CartLine[], products: PricedProduct[]): number {
  return lines.reduce((sum, l) => {
    const p = products.find((x) => x.id === l.productId);
    return p ? sum + p.priceCents * l.qty : sum;
  }, 0);
}

/** How many more empanadas are needed to reach the minimum (0 once reached). */
export function stillNeeded(count: number, rules: Pick<Rules, 'minEmpanadas'> = WHOLESALE_RULES) {
  return Math.max(0, rules.minEmpanadas - count);
}

export function meetsMinimum(count: number, rules: Pick<Rules, 'minEmpanadas'> = WHOLESALE_RULES) {
  return count >= rules.minEmpanadas;
}

/** Earliest moment an order placed at `now` can be picked up or delivered. */
export function earliestReady(now: Date, rules: Pick<Rules, 'leadTimeHours'> = WHOLESALE_RULES) {
  return new Date(now.getTime() + rules.leadTimeHours * 3600 * 1000);
}

/** Parkway Plaza food court hours: Mon–Sat 11 AM–8 PM, Sun 11 AM–6 PM. */
export function pickupCloseHour(weekday: number) {
  return weekday === 0 ? 18 : 20;
}

/**
 * Days (at local midnight) to offer for pickup or delivery: the next `count`
 * days whose closing time is at least the lead time away from `now`.
 * For delivery, pass the area's route weekdays (0 = Sunday).
 */
export function availableDays(
  now: Date,
  opts: {
    count?: number;
    weekdays?: number[];
    closeHour?: (weekday: number) => number;
    rules?: Pick<Rules, 'leadTimeHours'>;
  } = {},
): Date[] {
  const { count = 5, weekdays, closeHour = pickupCloseHour, rules = WHOLESALE_RULES } = opts;
  const earliest = earliestReady(now, rules).getTime();
  const out: Date[] = [];
  const day = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  for (let i = 0; i < 90 && out.length < count; i++) {
    const wd = day.getDay();
    const close = new Date(day);
    close.setHours(closeHour(wd), 0, 0, 0);
    const onRoute = !weekdays || weekdays.includes(wd);
    if (onRoute && close.getTime() >= earliest) out.push(new Date(day));
    day.setDate(day.getDate() + 1);
  }
  return out;
}

/** True when `day` can still be chosen for an order placed at `now`. */
export function isDayAllowed(
  day: Date,
  now: Date,
  opts: {
    weekdays?: number[];
    closeHour?: (weekday: number) => number;
    rules?: Pick<Rules, 'leadTimeHours'>;
  } = {},
) {
  const { weekdays, closeHour = pickupCloseHour, rules = WHOLESALE_RULES } = opts;
  if (weekdays && !weekdays.includes(day.getDay())) return false;
  const close = new Date(day.getFullYear(), day.getMonth(), day.getDate(), closeHour(day.getDay()));
  return close.getTime() >= earliestReady(now, rules).getTime();
}

export function formatCents(cents: number) {
  return `$${(cents / 100).toFixed(2)}`;
}
