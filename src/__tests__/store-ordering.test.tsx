import { act, fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';

import RootLayout from '@/app/_layout';
import Index from '@/app/index';
import SignIn from '@/app/sign-in';
import StoreLayout from '@/app/store/_layout';
import StoreTabs from '@/app/store/(tabs)/_layout';
import StoreHome from '@/app/store/(tabs)/index';
import Products from '@/app/store/(tabs)/products';
import Checkout from '@/app/store/checkout';
import Flavor from '@/app/store/flavor/[id]';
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
    expect(await screen.findByText('Thu, Dec 3')).toBeTruthy();
    expect(screen.getByText('Confirmed')).toBeTruthy();
    expect(screen.getByText('$240.00')).toBeTruthy();
  });

  it('Products blocks checkout until 100 empanadas, mixed and matched', async () => {
    renderRouter(routes, { initialUrl: '/store/products' });
    await screen.findByText('Our empanadas');
    expect(screen.getByText('Add 100 more to check out')).toBeTruthy();
    press('plus-emp-beef', 8); // 48
    press('plus-emp-chicken', 6); // 36
    expect(screen.getByText('Add 16 more to check out')).toBeTruthy();
    // Chimichurri does not count toward the 100.
    press('plus-sauce-chimichurri-8oz');
    expect(screen.getByText('Add 16 more to check out')).toBeTruthy();
    press('minus-sauce-chimichurri-8oz');
    press('plus-emp-humita', 3); // 18 -> 102
    expect(screen.getByText('Check out · $204.00')).toBeTruthy();
  });

  it('Checkout offers only days 48+ hours away and places the order', async () => {
    const app = renderRouter(routes, { initialUrl: '/store/products' });
    await screen.findByText('Our empanadas');
    press('plus-emp-beef', 17); // 102
    press('to-checkout');
    await screen.findByText('Review & pay');
    expect(app.getPathname()).toBe('/store/checkout');
    // Mon 8 AM: Tue Dec 1 closes 8 PM (36 h) is too soon; Wed Dec 2 (60 h) is the first.
    expect(screen.queryByTestId('day-12-1')).toBeNull();
    expect(screen.getByTestId('day-12-2')).toBeTruthy();
    // Delivery: only the El Cajon Thursday route.
    press('fulfillment-delivery');
    expect(screen.queryByTestId('day-12-2')).toBeNull();
    expect(screen.getByTestId('day-12-3')).toBeTruthy();
    expect(screen.getByText('Pick a day to place order')).toBeTruthy();
    press('day-12-3');
    expect(screen.getByText('Place order · Thu, Dec 3 · $204.00')).toBeTruthy();
    await act(async () => press('place-order'));
    expect(app.getPathname()).toBe('/store/order/o-1043');
    expect(screen.getByText('Order #1043')).toBeTruthy();
  });
});
