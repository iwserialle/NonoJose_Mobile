import {
  availableDays,
  empanadaCount,
  formatCents,
  isDayAllowed,
  meetsMinimum,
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
  });

  it('never offers a pickup day less than 48 hours away', () => {
    // Sat Nov 28 2026, 10 AM. Sun 29 closes 6 PM (32 h): too soon. Mon 30 closes 8 PM (58 h): OK.
    const now = new Date(2026, 10, 28, 10, 0);
    expect(availableDays(now, { count: 3 }).map((d) => d.getDate())).toEqual([30, 1, 2]);
    // Mon Nov 30, 9 PM: Wed Dec 2 closes 8 PM, 47 h away, so the first day is Thu Dec 3.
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
