import {
  availableDays,
  canChange,
  empanadaCount,
  formatCents,
  isDayAllowed,
  meetsMinimum,
  orderDeadline,
  stillNeeded,
  subtotalCents,
} from '@/lib/order-rules';

const products = [
  { id: 'beef', priceCents: 200, countsTowardMinimum: true },
  { id: 'chicken', priceCents: 200, countsTowardMinimum: true },
  { id: 'chimi', priceCents: 600, countsTowardMinimum: false },
];

describe('wholesale order rules', () => {
  it('counts only empanadas toward the 100 minimum, mixed and matched', () => {
    const lines = [
      { productId: 'beef', qty: 60 },
      { productId: 'chicken', qty: 40 },
      { productId: 'chimi', qty: 5 },
    ];
    expect(empanadaCount(lines, products)).toBe(100);
    expect(meetsMinimum(100)).toBe(true);
    expect(meetsMinimum(99)).toBe(false);
    expect(stillNeeded(84)).toBe(16);
    expect(stillNeeded(120)).toBe(0);
  });

  it('prices every empanada at $2.00', () => {
    expect(subtotalCents([{ productId: 'beef', qty: 108 }], products)).toBe(21600);
    expect(formatCents(21600)).toBe('$216.00');
    expect(formatCents(984000)).toBe('$9,840.00');
  });

  it('never offers a day less than 48 hours before it opens at 11 AM', () => {
    // Sat Nov 28 2026, 10 AM. Sun 29 opens 11 AM (25 h away): too soon. Mon 30 (49 h): OK.
    const now = new Date(2026, 10, 28, 10, 0);
    expect(availableDays(now, { count: 3 }).map((d) => d.getDate())).toEqual([30, 1, 2]);
    // Mon Nov 30, 9 PM: Wed Dec 2 opens 38 h away, so the first day is Thu Dec 3.
    const late = availableDays(new Date(2026, 10, 30, 21, 0), { count: 1 });
    expect(late[0].getDate()).toBe(3);
    expect(isDayAllowed(new Date(2026, 11, 2), new Date(2026, 10, 30, 21, 0))).toBe(false);
  });

  it('offers only the area route days for delivery', () => {
    const now = new Date(2026, 10, 30, 8, 0); // Monday morning
    const days = availableDays(now, { count: 2, weekdays: [4] }); // Thursday route
    expect(days.map((d) => d.getDay())).toEqual([4, 4]);
    expect(days[0].getDate()).toBe(3);
    expect(isDayAllowed(new Date(2026, 11, 2), now, { weekdays: [4] })).toBe(false);
  });
});

describe('changing an order', () => {
  it('allows changes until 48 hours before the day opens at 11 AM', () => {
    const thu = new Date(2026, 11, 3);
    const deadline = orderDeadline(thu);
    expect(deadline).toEqual(new Date(2026, 11, 1, 11, 0));
    expect(canChange(thu, new Date(2026, 11, 1, 10, 59))).toBe(true);
    expect(canChange(thu, new Date(2026, 11, 1, 11, 0))).toBe(false);
  });
});
