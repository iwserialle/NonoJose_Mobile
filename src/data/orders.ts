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
  area: 'El Cajon',
  /** Weekdays the rep delivers to this area (0 = Sunday). Sample: Thursdays. */
  routeWeekdays: [4],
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
    date: day(2026, 12, 3),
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
];
