import { fireEvent } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';

import RootLayout from '@/app/_layout';
import Index from '@/app/index';
import SignIn from '@/app/sign-in';
import StoreLayout from '@/app/store/_layout';
import StoreTabs from '@/app/store/(tabs)/_layout';
import StoreHome from '@/app/store/(tabs)/index';
import RepLayout from '@/app/rep/_layout';
import RepTabs from '@/app/rep/(tabs)/_layout';
import RepStores from '@/app/rep/(tabs)/index';
import AdminLayout from '@/app/admin/_layout';
import AdminDashboard from '@/app/admin/index';

jest.mock('expo-font', () => ({
  ...jest.requireActual('expo-font'),
  useFonts: () => [true, null],
}));

const routes = {
  _layout: RootLayout,
  index: Index,
  'sign-in': SignIn,
  'store/_layout': StoreLayout,
  'store/(tabs)/_layout': StoreTabs,
  'store/(tabs)/index': StoreHome,
  'rep/_layout': RepLayout,
  'rep/(tabs)/_layout': RepTabs,
  'rep/(tabs)/index': RepStores,
  'admin/_layout': AdminLayout,
  'admin/index': AdminDashboard,
};

describe('sign in and role homes', () => {
  it('starts on the sign-in screen', async () => {
    renderRouter(routes, { initialUrl: '/' });
    expect((await screen.findAllByText('Sign in')).length).toBe(2);
    expect(screen.getByText(/sales rep sets up your account/)).toBeTruthy();
  });

  it.each([
    ['store', '/store', 'Start new order'],
    ['rep', '/rep', 'My stores'],
    ['admin', '/admin', 'Dashboard'],
  ])('a %s test login opens its own home', async (role, path, heading) => {
    const app = renderRouter(routes, { initialUrl: '/sign-in' });
    fireEvent.press(await screen.findByTestId(`test-login-${role}`));
    expect(app.getPathname()).toBe(path);
    expect(screen.getAllByText(heading).length).toBeGreaterThan(0);
  });

  it('sends someone who is not signed in back to sign in', async () => {
    const app = renderRouter(routes, { initialUrl: '/admin' });
    expect(app.getPathname()).toBe('/sign-in');
  });
});
