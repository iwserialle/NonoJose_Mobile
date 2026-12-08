import { act, fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';

import RootLayout from '@/app/_layout';
import Index from '@/app/index';
import SignIn from '@/app/sign-in';
import StoreLayout from '@/app/store/_layout';
import StoreTabs from '@/app/store/(tabs)/_layout';
import StoreAccount from '@/app/store/(tabs)/account';
import StoreHome from '@/app/store/(tabs)/index';
import Orders from '@/app/store/(tabs)/orders';
import Products from '@/app/store/(tabs)/products';
import Checkout from '@/app/store/checkout';
import OrderDetail from '@/app/store/order/[id]';
import {
  dayFromIso,
  isoDay,
  orderError,
  orderFromRow,
  storeFromRow,
  toRpcLines,
} from '@/lib/backend';

jest.mock('expo-font', () => ({
  ...jest.requireActual('expo-font'),
  useFonts: () => [true, null],
}));

// Signed in for real as Ana at Sample Café (East County, Friday route).
jest.mock('@/state/session', () => {
  const actual = jest.requireActual('@/state/session');
  return {
    ...actual,
    SessionProvider: ({ children }: { children: React.ReactNode }) =>
      actual.SessionProvider({
        children,
        initialUser: {
          role: 'store',
          name: 'Ana',
          email: 'ana@cafe.test',
          id: 'u-ana',
          storeId: 's-1',
          storeName: 'Sample Café',
          source: 'server',
        },
      }),
  };
});

type Row = Record<string, unknown> & { id: string };

// A small stand-in for the database: one store, its orders, and place_order /
// change_order that answer the way the real ones do.
const mockDb = {
  orders: [] as Row[],
  refuse: '' as string,
  rpc: jest.fn(),
};

jest.mock('@/lib/supabase', () => {
  const store = {
    legal_name: 'Sample Café LLC',
    dba: 'Sample Café',
    address: '1 Main St',
    city: 'El Cajon',
    pay_options: ['card', 'pay_later'],
    delivery_areas: { name: 'East County', route_weekday: 5 },
    rep: { full_name: 'Marco Díaz' },
  };
  const from = (table: string) => {
    let id: string | null = null;
    const q = {
      select: () => q,
      eq: (col: string, v: string) => ((id = col === 'id' ? v : id), q),
      order: () => q,
      limit: () => q,
      single: async () =>
        table === 'stores'
          ? { data: store, error: null }
          : { data: mockDb.orders.find((o) => o.id === id) ?? null, error: null },
      then: (done: (r: unknown) => unknown) => done({ data: mockDb.orders, error: null }),
    };
    return q;
  };
  const rpc = async (fn: string, args: Record<string, unknown>) => {
    mockDb.rpc(fn, args);
    if (mockDb.refuse) return { data: null, error: { code: 'P0001', message: mockDb.refuse } };
    const lines = args.p_lines as { product_id: string; quantity: number }[];
    const count = lines.reduce((n, l) => n + l.quantity, 0);
    const row: Row = {
      id: fn === 'place_order' ? `uuid-${mockDb.orders.length + 1}` : (args.p_order_id as string),
      number: 1001 + mockDb.orders.length,
      fulfillment: args.p_fulfillment,
      fulfill_on: args.p_day,
      status: args.p_payment === 'pay_later' ? 'confirmed' : 'placed',
      payment_option: args.p_payment,
      payment_status: 'unpaid',
      total_cents: count * 200,
      placed_at: '2026-11-30T16:00:00Z',
      order_items: lines,
    };
    mockDb.orders = [...mockDb.orders.filter((o) => o.id !== row.id), row];
    return { data: row, error: null };
  };
  return { BACKEND_ON: true, supabase: { from, rpc, auth: {} } };
});

const routes = {
  _layout: RootLayout,
  index: Index,
  'sign-in': SignIn,
  'store/_layout': StoreLayout,
  'store/(tabs)/_layout': StoreTabs,
  'store/(tabs)/index': StoreHome,
  'store/(tabs)/products': Products,
  'store/(tabs)/orders': Orders,
  'store/(tabs)/account': StoreAccount,
  'store/checkout': Checkout,
  'store/order/[id]': OrderDetail,
};

const press = (id: string, times = 1) => {
  for (let i = 0; i < times; i++) fireEvent.press(screen.getByTestId(id));
};

// Monday Nov 30 2026, 8 AM.
beforeEach(() => {
  jest.useFakeTimers({ now: new Date(2026, 10, 30, 8, 0), advanceTimers: true });
  mockDb.orders = [
    {
      id: 'uuid-0',
      number: 1000,
      fulfillment: 'delivery',
      fulfill_on: '2026-12-04',
      status: 'confirmed',
      payment_option: 'pay_later',
      payment_status: 'unpaid',
      total_cents: 12000,
      placed_at: '2026-11-28T16:00:00Z',
      order_items: [{ product_id: 'emp-beef', quantity: 60 }],
    },
  ];
  mockDb.refuse = '';
  mockDb.rpc.mockClear();
});
afterEach(() => jest.useRealTimers());

const toCheckoutWith54 = async () => {
  await screen.findByText('Our empanadas');
  press('plus-emp-beef', 9); // 54
  press('to-checkout');
  await screen.findByText('Review & pay');
};

describe('store ordering on the database', () => {
  it('Home shows the store’s real upcoming order', async () => {
    renderRouter(routes, { initialUrl: '/store' });
    expect(await screen.findByText('Fri, Dec 4')).toBeTruthy();
    expect(screen.getByText("Delivery on your rep's East County route")).toBeTruthy();
  });

  it('places an order through the database on the store’s route day', async () => {
    const app = renderRouter(routes, { initialUrl: '/store/products' });
    await toCheckoutWith54();
    press('fulfillment-delivery');
    // East County delivers Fridays only.
    expect(screen.queryByTestId('day-12-3')).toBeNull();
    press('day-12-4');
    await act(async () => press('place-order'));
    expect(mockDb.rpc).toHaveBeenCalledWith('place_order', {
      p_store_id: 's-1',
      p_fulfillment: 'delivery',
      p_day: '2026-12-04',
      p_lines: [{ product_id: 'emp-beef', quantity: 54 }],
      p_payment: 'card',
    });
    expect(app.getPathname()).toBe('/store/order/uuid-2');
    expect(screen.getByText('Order #1002')).toBeTruthy();
  });

  it('shows the database’s reason and keeps the cart when it says no', async () => {
    mockDb.refuse = 'This store is not approved for ordering yet.';
    const app = renderRouter(routes, { initialUrl: '/store/products' });
    await toCheckoutWith54();
    press('day-12-2');
    await act(async () => press('place-order'));
    expect(screen.getByTestId('order-problem').props.children).toBe(
      'This store is not approved for ordering yet.',
    );
    expect(app.getPathname()).toBe('/store/checkout');
    expect(screen.getByText('54 empanadas')).toBeTruthy();
  });

  it('Change order sends the new items, day and payment', async () => {
    const app = renderRouter(routes, { initialUrl: '/store/order/uuid-0' });
    expect(await screen.findByText('Order #1000')).toBeTruthy();
    press('change-order');
    press('plus-emp-beef'); // 66
    press('to-checkout');
    expect(await screen.findByText('Change order #1000')).toBeTruthy();
    await act(async () => press('place-order'));
    expect(mockDb.rpc).toHaveBeenCalledWith('change_order', {
      p_order_id: 'uuid-0',
      p_lines: [{ product_id: 'emp-beef', quantity: 66 }],
      p_fulfillment: 'delivery',
      p_day: '2026-12-04',
      p_payment: 'pay_later',
    });
    expect(app.getPathname()).toBe('/store/order/uuid-0');
    expect(screen.getByText('66 empanadas')).toBeTruthy();
  });

  it('Account shows the store’s real area, route day and rep', async () => {
    renderRouter(routes, { initialUrl: '/store/account' });
    expect(await screen.findByText('East County area · Fridays')).toBeTruthy();
    expect(screen.getByText('Rep: Marco Díaz')).toBeTruthy();
    expect(screen.getByText('1 Main St, El Cajon')).toBeTruthy();
  });
});

describe('database rows to screens', () => {
  it('reads days as local dates, not UTC', () => {
    const d = dayFromIso('2026-12-04');
    expect([d.getFullYear(), d.getMonth(), d.getDate(), d.getHours()]).toEqual([2026, 11, 4, 0]);
    expect(isoDay(new Date(2026, 0, 5, 23, 30))).toBe('2026-01-05');
  });

  it('maps an order row', () => {
    const o = orderFromRow({
      id: 'x',
      number: 1007,
      fulfillment: 'pickup',
      fulfill_on: '2026-12-02',
      status: 'placed',
      payment_option: 'card',
      payment_status: 'paid',
      total_cents: 10000,
      placed_at: '2026-11-30T16:00:00Z',
      order_items: [{ product_id: 'emp-beef', quantity: 50 }],
    });
    expect(o.number).toBe('1007');
    expect(o.paid).toBe(true);
    expect(o.lines).toEqual([{ productId: 'emp-beef', qty: 50 }]);
  });

  it('handles a store with no delivery area yet', () => {
    const s = storeFromRow({
      legal_name: 'New LLC',
      dba: null,
      address: '',
      city: 'Santee',
      pay_options: ['card'],
      delivery_areas: null,
      rep: null,
    });
    expect(s).toMatchObject({
      name: 'New LLC',
      address: 'Santee',
      area: '',
      routeWeekdays: [],
      payLaterAllowed: false,
    });
  });

  it('drops empty lines before sending', () => {
    expect(
      toRpcLines([
        { productId: 'a', qty: 0 },
        { productId: 'b', qty: 6 },
      ]),
    ).toEqual([{ product_id: 'b', quantity: 6 }]);
  });

  it('passes rule messages through and hides other errors', () => {
    expect(orderError({ code: 'P0001', message: 'Orders need at least 50 empanadas.' })).toBe(
      'Orders need at least 50 empanadas.',
    );
    expect(orderError({ code: '23505', message: 'duplicate key value' })).toBe(
      'That didn’t go through. Try again, or call your Nono José rep.',
    );
    expect(orderError({ message: 'TypeError: Network request failed' })).toMatch(/Can’t reach/);
  });
});
