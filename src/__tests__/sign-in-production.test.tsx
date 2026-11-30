import { screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';

import RootLayout from '@/app/_layout';
import Index from '@/app/index';
import SignIn from '@/app/sign-in';

jest.mock('expo-font', () => ({
  ...jest.requireActual('expo-font'),
  useFonts: () => [true, null],
}));

// The production (store) app.
jest.mock('@/lib/variant', () => ({ APP_VARIANT: 'production', SHOW_TEST_LOGINS: false }));

describe('production app sign-in', () => {
  it('has no test logins', async () => {
    renderRouter(
      { _layout: RootLayout, index: Index, 'sign-in': SignIn },
      { initialUrl: '/sign-in' },
    );
    expect((await screen.findAllByText('Sign in')).length).toBe(2);
    expect(screen.queryByText('Test logins (sample data)')).toBeNull();
    expect(screen.queryByTestId('test-login-store')).toBeNull();
  });
});
