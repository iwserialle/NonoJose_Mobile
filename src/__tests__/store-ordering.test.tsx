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
import Flavor from '@/app/store/flavor/[id]';
import Notifications from '@/app/store/notifications';
import OrderDetail from '@/app/store/order/[id]';

jest.mock('expo-font', () => ({
  ...jest.requireActual('expo-font'),
  useFonts: () => [true, null],
}));

// Open the app already signed in as the sample store.
jest.mock('@/state/session', () => {
  const actual = jest.requireActual('@/state/session');
  return {
    ...actual,
    SessionProvider: ({ children }: { children: React.ReactNode }) =>
      actual.SessionProvider({ children, initialRole: 'store' }),
  };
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
  'store/notifications': Notifications,
  'store/checkout': Checkout,
  'store/flavor/[id]': Flavor,
  'store/order/[id]': OrderDetail,
};

// Monday Nov 30 2026, 8 AM.
beforeEach(() => jest.useFakeTimers({ now: new Date(2026, 10, 30, 8, 0), advanceTimers: true }));
afterEach(() => jest.useRealTimers());

const press = (id: string, times = 1) => {
  for (let i = 0; i < times; i++) fireEvent.press(screen.getByTestId(id));
};

describe('store ordering on sample data', () => {
  it('Home shows the upcoming sample order', async () => {
    renderRouter(routes, { initialUrl: '/store' });
    expect(await screen.findByText('Fri, Dec 4')).toBeTruthy();
    expect(screen.getByText('Confirmed')).toBeTruthy();
    expect(screen.getByText('$240.00')).toBeTruthy();
  });

  it('Products blocks checkout until 50 empanadas, mixed and matched', async () => {
    renderRouter(routes, { initialUrl: '/store/products' });
    await screen.findByText('Our empanadas');
    expect(screen.getByText('Add 50 more to check out')).toBeTruthy();
    press('plus-emp-beef', 5); // 30
    press('plus-emp-chicken', 3); // 18 -> 48
    expect(screen.getByText('Add 2 more to check out')).toBeTruthy();
    // Chimichurri does not count toward the 50.
    press('plus-sauce-chimichurri-8oz');
    expect(screen.getByText('Add 2 more to check out')).toBeTruthy();
    press('minus-sauce-chimichurri-8oz');
    press('plus-emp-humita'); // 6 -> 54
    expect(screen.getByText('Check out · $108.00')).toBeTruthy();
  });

  it('Checkout offers only days 48+ hours away and places the order', async () => {
    const app = renderRouter(routes, { initialUrl: '/store/products' });
    await screen.findByText('Our empanadas');
    press('plus-emp-beef', 17); // 102
    press('to-checkout');
    await screen.findByText('Review & pay');
    expect(app.getPathname()).toBe('/store/checkout');
    // Mon 8 AM: Tue Dec 1 opens 27 h away (too soon); Wed Dec 2 (51 h) is the first.
    expect(screen.queryByTestId('day-12-1')).toBeNull();
    expect(screen.getByTestId('day-12-2')).toBeTruthy();
    // Delivery: only the East County Friday route.
    press('fulfillment-delivery');
    expect(screen.queryByTestId('day-12-2')).toBeNull();
    expect(screen.queryByTestId('day-12-3')).toBeNull();
    expect(screen.getByTestId('day-12-4')).toBeTruthy();
    expect(screen.getByText('Pick a day to place order')).toBeTruthy();
    press('day-12-4');
    expect(screen.getByText('Place order · Fri, Dec 4 · $204.00')).toBeTruthy();
    await act(async () => press('place-order'));
    expect(app.getPathname()).toBe('/store/order/o-1043');
    expect(screen.getByText('Order #1043')).toBeTruthy();
  });

  it('Orders lists upcoming and past, and Reorder fills checkout', async () => {
    const app = renderRouter(routes, { initialUrl: '/store/orders' });
    expect(await screen.findByText('Upcoming (1)')).toBeTruthy();
    expect(screen.getByText(/Order #1042/)).toBeTruthy();
    expect(screen.getByText('Fri, Nov 20')).toBeTruthy();
    press('reorder-o-1031');
    await screen.findByText('Review & pay');
    expect(app.getPathname()).toBe('/store/checkout');
    expect(screen.getByText('108 empanadas')).toBeTruthy();
  });

  it('Order detail shows progress and lets the store change it before the deadline', async () => {
    const app = renderRouter(routes, { initialUrl: '/store/order/o-1042' });
    expect(await screen.findByText('Order #1042')).toBeTruthy();
    expect(screen.getByText('On the way')).toBeTruthy();
    expect(screen.getByText(/change this order until Wed, Dec 2 at 11:00 AM/)).toBeTruthy();
    press('change-order');
    expect(app.getPathname()).toBe('/store/products');
    expect(screen.getByTestId('qty-emp-beef').props.children).toBe(36);
    press('plus-emp-beef');
    press('to-checkout');
    expect(await screen.findByText('Change order #1042')).toBeTruthy();
    await act(async () => press('place-order'));
    expect(app.getPathname()).toBe('/store/order/o-1042');
    expect(screen.getByText('126 empanadas')).toBeTruthy();
  });

  it('Notifications can all be marked read', async () => {
    renderRouter(routes, { initialUrl: '/store/notifications' });
    expect(await screen.findByText('Order confirmed')).toBeTruthy();
    fireEvent.press(screen.getByText('Mark all read'));
    expect(screen.queryByText('Mark all read')).toBeNull();
  });

  it('Account switches between Dark, Light and Phone setting', async () => {
    renderRouter(routes, { initialUrl: '/store/account' });
    expect(await screen.findByText('My account')).toBeTruthy();
    expect(screen.getByText('East County area · Fridays')).toBeTruthy();
    fireEvent.press(screen.getByText('Light'));
    expect(screen.getByRole('radio', { name: 'Light' }).props.accessibilityState.selected).toBe(
      true,
    );
    fireEvent.press(screen.getByText('Dark'));
  });
});
