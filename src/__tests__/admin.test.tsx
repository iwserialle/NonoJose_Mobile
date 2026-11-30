import { fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';

import RootLayout from '@/app/_layout';
import Index from '@/app/index';
import SignIn from '@/app/sign-in';
import AdminLayout from '@/app/admin/_layout';
import AdminAccount from '@/app/admin/account';
import AdminDashboard from '@/app/admin/index';
import AdminOrders from '@/app/admin/orders';
import AdminProducts from '@/app/admin/products';
import AdminProduction from '@/app/admin/production';
import AdminStores from '@/app/admin/stores';
import { cutoffLabel, orderStatus, toCsv } from '@/lib/admin-rules';

jest.mock('expo-font', () => ({
  ...jest.requireActual('expo-font'),
  useFonts: () => [true, null],
}));

jest.mock('@/state/session', () => {
  const actual = jest.requireActual('@/state/session');
  return {
    ...actual,
    SessionProvider: ({ children }: { children: React.ReactNode }) =>
      actual.SessionProvider({ children, initialRole: 'admin' }),
  };
});

const routes = {
  _layout: RootLayout,
  index: Index,
  'sign-in': SignIn,
  'admin/_layout': AdminLayout,
  'admin/index': AdminDashboard,
  'admin/orders': AdminOrders,
  'admin/production': AdminProduction,
  'admin/stores': AdminStores,
  'admin/products': AdminProducts,
  'admin/account': AdminAccount,
};

// Monday Nov 30 2026, 8 AM.
beforeEach(() => jest.useFakeTimers({ now: new Date(2026, 10, 30, 8, 0), advanceTimers: true }));
afterEach(() => jest.useRealTimers());

describe('admin rules', () => {
  it('marks a day final once changes close, 48 hours before 11 AM', () => {
    const now = new Date(2026, 10, 30, 8, 0);
    expect(orderStatus(new Date(2026, 10, 19), now)).toBe('done');
    expect(orderStatus(new Date(2026, 11, 1), now)).toBe('final'); // closed Sun 11 AM
    expect(orderStatus(new Date(2026, 11, 2), now)).toBe('open'); // closes Mon 11 AM
    expect(cutoffLabel(4)).toBe('Tue 11 AM');
    expect(cutoffLabel(3)).toBe('Mon 11 AM');
    expect(
      toCsv([
        ['Beef · Carne', 1],
        ['a, b', 'say "hi"'],
      ]),
    ).toBe('Beef · Carne,1\n"a, b","say ""hi"""');
  });
});

describe('admin on sample data', () => {
  it('Dashboard shows month totals and store counts', async () => {
    renderRouter(routes, { initialUrl: '/admin' });
    expect(await screen.findByLabelText('Sales: $9,840')).toBeTruthy();
    expect(screen.getByLabelText('Active stores: 5')).toBeTruthy();
    expect(screen.getByText('2 at risk · 1 inactive')).toBeTruthy();
  });

  it('filters orders by payment and search', async () => {
    renderRouter(routes, { initialUrl: '/admin/orders' });
    expect(await screen.findByText('#1042')).toBeTruthy();
    fireEvent.press(screen.getByText('Needs payment'));
    expect(screen.queryByText('#1042')).toBeNull();
    expect(screen.getByText('#1038')).toBeTruthy();
    fireEvent.press(screen.getByText('All'));
    fireEvent.changeText(screen.getByLabelText('Search orders'), 'alpine');
    expect(screen.getByText('#1040')).toBeTruthy();
    expect(screen.queryByText('#1038')).toBeNull();
  });

  it('production marks Tuesday final and totals the week', async () => {
    renderRouter(routes, { initialUrl: '/admin/production' });
    expect(await screen.findByText('Tue 1 · final')).toBeTruthy();
    expect(screen.getByText('Wed 2')).toBeTruthy();
    expect(screen.getByText('630')).toBeTruthy(); // beef: 180+140+220+90
  });

  it('approves a new store after review', async () => {
    renderRouter(routes, { initialUrl: '/admin/stores' });
    expect(await screen.findByText('1 new store waiting for review.')).toBeTruthy();
    fireEvent.press(screen.getByTestId('review'));
    fireEvent.press(screen.getByTestId('approve-Sunrise Coffee'));
    expect(screen.queryByText('1 new store waiting for review.')).toBeNull();
    expect(screen.getAllByText('New').length).toBeGreaterThan(0);
  });

  it('turns a flavor on or off sale', async () => {
    renderRouter(routes, { initialUrl: '/admin/products' });
    const apple = await screen.findByTestId('toggle-emp-apple-pie');
    expect(apple.props.accessibilityState.checked).toBe(false);
    fireEvent.press(apple);
    expect(screen.getByTestId('toggle-emp-apple-pie').props.accessibilityState.checked).toBe(true);
    // Route days: Northeast SD Mon, Northwest SD Tue, South Bay Wed, San Diego Thu, East County Fri.
    expect(screen.getByText(/Northeast SD/)).toBeTruthy();
    expect(screen.getByText('Monday')).toBeTruthy();
    expect(screen.getByText(/order by Sat 11 AM/)).toBeTruthy();
    expect(screen.getByText(/order by Sun 11 AM/)).toBeTruthy();
    expect(screen.getByText(/order by Mon 11 AM/)).toBeTruthy();
    expect(screen.getByText(/order by Tue 11 AM/)).toBeTruthy();
    expect(screen.getByText(/order by Wed 11 AM/)).toBeTruthy();
  });
});
