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

/** Opening hour at Parkway Plaza (Mon–Sat 11–8, Sun 11–6); deliveries start then too. */
export const OPEN_HOUR = 11;

/**
 * Last moment to place, change or cancel an order for `day`: 48 hours before
 * that day opens at 11 AM. Example: Thursday's order is due by Tuesday 11 AM.
 */
export function orderDeadline(day: Date, rules: Pick<Rules, 'leadTimeHours'> = WHOLESALE_RULES) {
  const open = new Date(day.getFullYear(), day.getMonth(), day.getDate(), OPEN_HOUR);
  return new Date(open.getTime() - rules.leadTimeHours * 3600 * 1000);
}

/** True when `day` can still be chosen (or an order for it changed) at `now`. */
export function isDayAllowed(
  day: Date,
  now: Date,
  opts: { weekdays?: number[]; rules?: Pick<Rules, 'leadTimeHours'> } = {},
) {
  const { weekdays, rules = WHOLESALE_RULES } = opts;
  if (weekdays && !weekdays.includes(day.getDay())) return false;
  return now.getTime() < orderDeadline(day, rules).getTime();
}

/**
 * Days (at local midnight) to offer for pickup or delivery: the next `count`
 * days still open for ordering. For delivery, pass the area's route weekdays
 * (0 = Sunday).
 */
export function availableDays(
  now: Date,
  opts: { count?: number; weekdays?: number[]; rules?: Pick<Rules, 'leadTimeHours'> } = {},
): Date[] {
  const { count = 5, ...rest } = opts;
  const out: Date[] = [];
  const day = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  for (let i = 0; i < 90 && out.length < count; i++) {
    if (isDayAllowed(day, now, rest)) out.push(new Date(day));
    day.setDate(day.getDate() + 1);
  }
  return out;
}

export function formatCents(cents: number) {
  const [whole, part] = (cents / 100).toFixed(2).split('.');
  return `$${Number(whole).toLocaleString('en-US')}.${part}`;
}

/** An order can be changed or canceled until its order deadline. */
export function canChange(
  day: Date,
  now: Date,
  rules: Pick<Rules, 'leadTimeHours'> = WHOLESALE_RULES,
) {
  return isDayAllowed(day, now, { rules });
}
