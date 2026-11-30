// Sample orders and store details for building screens before the server exists.
import type { CartLine } from '@/lib/order-rules';

export type FulfillmentType = 'pickup' | 'delivery';
export type OrderStatus =
  'placed' | 'confirmed' | 'ready' | 'out_for_delivery' | 'completed' | 'canceled';
export type PaymentOption = 'card' | 'pay_later';

export type Order = {
  id: string;
  number: string;
  lines: CartLine[];
  fulfillment: FulfillmentType;
  /** The pickup or delivery day, at local midnight. */
  date: Date;
  status: OrderStatus;
  payment: PaymentOption;
  paid: boolean;
  totalCents: number;
  placedAt: Date;
};

export const STATUS_LABEL: Record<OrderStatus, string> = {
  placed: 'Placed',
  confirmed: 'Confirmed',
  ready: 'Ready',
  out_for_delivery: 'Out for delivery',
  completed: 'Completed',
  canceled: 'Canceled',
};

/** The signed-in sample store: its delivery area, route day and payment setting. */
export const SAMPLE_STORE = {
  name: 'Café Parkway (sample)',
  address: '[Store address], El Cajon, CA',
  repName: 'Marco Díaz (sample)',
  area: 'East County',
  routeDayName: 'Fridays',
  /** Weekdays the rep delivers to this area (0 = Sunday). East County: Fridays. */
  routeWeekdays: [5],
  /** Admin turns "pay on delivery / at pickup" on per store. */
  payLaterAllowed: true,
};

export const PICKUP_ADDRESS = 'Parkway Plaza food court, 415 Fletcher Pkwy, El Cajon';

const day = (y: number, m: number, d: number) => new Date(y, m - 1, d);

export const SAMPLE_ORDERS: Order[] = [
  {
    id: 'o-1042',
    number: '1042',
    lines: [
      { productId: 'emp-beef', qty: 36 },
      { productId: 'emp-chicken', qty: 36 },
      { productId: 'emp-ham-cheese', qty: 24 },
      { productId: 'emp-spinach', qty: 24 },
    ],
    fulfillment: 'delivery',
    date: day(2026, 12, 4),
    status: 'confirmed',
    payment: 'card',
    paid: true,
    totalCents: 24000,
    placedAt: day(2026, 11, 28),
  },
  {
    id: 'o-1031',
    number: '1031',
    lines: [
      { productId: 'emp-beef', qty: 48 },
      { productId: 'emp-chicken', qty: 36 },
      { productId: 'emp-humita', qty: 24 },
      { productId: 'sauce-chimichurri-8oz', qty: 4 },
    ],
    fulfillment: 'pickup',
    date: day(2026, 11, 20),
    status: 'completed',
    payment: 'card',
    paid: true,
    totalCents: 24000,
    placedAt: day(2026, 11, 17),
  },
  ...[
    [
      2026,
      11,
      6,
      'delivery',
      [
        ['emp-beef', 48],
        ['emp-chicken', 48],
        ['emp-caprese', 24],
      ],
    ],
    [
      2026,
      10,
      25,
      'pickup',
      [
        ['emp-beef', 40],
        ['emp-chicken', 40],
        ['emp-fugazzetta', 20],
      ],
    ],
    [
      2026,
      10,
      9,
      'delivery',
      [
        ['emp-beef', 50],
        ['emp-chicken', 50],
      ],
    ],
  ].map(([y, m, d, f, ls], i): Order => {
    const lines = (ls as [string, number][]).map(([productId, qty]) => ({ productId, qty }));
    const total = lines.reduce((t, l) => t + l.qty * 200, 0);
    return {
      id: `o-10${28 - i * 4}`,
      number: `10${28 - i * 4}`,
      lines,
      fulfillment: f as FulfillmentType,
      date: day(y as number, m as number, d as number),
      status: 'completed',
      payment: 'card',
      paid: true,
      totalCents: total,
      placedAt: day(y as number, m as number, (d as number) - 3),
    };
  }),
];
