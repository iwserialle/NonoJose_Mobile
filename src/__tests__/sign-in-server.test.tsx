import { act, fireEvent } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';

import RootLayout from '@/app/_layout';
import Index from '@/app/index';
import SignIn from '@/app/sign-in';
import StoreLayout from '@/app/store/_layout';
import StoreTabs from '@/app/store/(tabs)/_layout';
import StoreHome from '@/app/store/(tabs)/index';
import AdminLayout from '@/app/admin/_layout';
import AdminDashboard from '@/app/admin/index';
import { signInError } from '@/lib/auth-messages';

jest.mock('expo-font', () => ({
  ...jest.requireActual('expo-font'),
  useFonts: () => [true, null],
}));

// A stand-in for the database: two accounts, Ana (store) and the office (admin),
// plus Lost, a store login not linked to any store yet.
const ACCOUNTS: Record<string, { id: string; password: string }> = {
  'ana@cafe.test': { id: 'u-ana', password: 'right' },
  'office@nonojose.test': { id: 'u-office', password: 'right' },
  'lost@store.test': { id: 'u-lost', password: 'right' },
};
const PROFILES: Record<string, { role: string; full_name: string }> = {
  'u-ana': { role: 'store', full_name: 'Ana López' },
  'u-office': { role: 'admin', full_name: 'Office' },
  'u-lost': { role: 'store', full_name: 'Lost' },
};
const MEMBERS: Record<string, unknown> = {
  'u-ana': { store_id: 's-1', stores: { legal_name: 'Sample Café LLC', dba: 'Sample Café' } },
};

const mockAuth = {
  session: null as null | { user: { id: string; email: string } },
  signOut: jest.fn(async () => {
    mockAuth.session = null;
    return { error: null };
  }),
  reset: jest.fn(async () => ({ error: null })),
};

jest.mock('@/lib/supabase', () => {
  const table = (name: string) => {
    let id = '';
    const q = {
      select: () => q,
      eq: (_col: string, v: string) => ((id = v), q),
      limit: () => q,
      order: () => q,
      maybeSingle: async () => ({
        data: (name === 'profiles' ? PROFILES : MEMBERS)[id] ?? null,
        error: null,
      }),
      // The signed-in store's details, and no orders yet.
      single: async () => ({
        data: {
          legal_name: 'Sample Café LLC',
          dba: 'Sample Café',
          address: '1 Main St',
          city: 'El Cajon',
          pay_options: ['card'],
          delivery_areas: { name: 'East County', route_weekday: 5 },
          rep: { full_name: 'Marco' },
        },
        error: null,
      }),
      then: (done: (r: unknown) => unknown) => done({ data: [], error: null }),
    };
    return q;
  };
  return {
    BACKEND_ON: true,
    supabase: {
      from: table,
      auth: {
        getSession: async () => ({ data: { session: mockAuth.session } }),
        onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
        signInWithPassword: async ({ email, password }: { email: string; password: string }) => {
          const a = ACCOUNTS[email];
          if (!a || a.password !== password)
            return { data: { user: null }, error: { message: 'Invalid login credentials' } };
          mockAuth.session = { user: { id: a.id, email } };
          return { data: { user: { id: a.id, email } }, error: null };
        },
        signOut: () => mockAuth.signOut(),
        resetPasswordForEmail: () => mockAuth.reset(),
      },
    },
  };
});

const routes = {
  _layout: RootLayout,
  index: Index,
  'sign-in': SignIn,
  'store/_layout': StoreLayout,
  'store/(tabs)/_layout': StoreTabs,
  'store/(tabs)/index': StoreHome,
  'admin/_layout': AdminLayout,
  'admin/index': AdminDashboard,
};

const signIn = async (email: string, password: string) => {
  fireEvent.changeText(await screen.findByLabelText('Email'), email);
  fireEvent.changeText(screen.getByLabelText('Password'), password);
  await act(async () => fireEvent.press(screen.getByTestId('sign-in')));
};

beforeEach(() => {
  mockAuth.session = null;
  jest.clearAllMocks();
});

describe('real sign-in (database connected)', () => {
  it('a store signs in with email and lands on its own home', async () => {
    const app = renderRouter(routes, { initialUrl: '/sign-in' });
    await signIn('ana@cafe.test', 'right');
    expect(app.getPathname()).toBe('/store');
  });

  it('the office signs in to the admin dashboard', async () => {
    const app = renderRouter(routes, { initialUrl: '/sign-in' });
    await signIn('office@nonojose.test', 'right');
    expect(app.getPathname()).toBe('/admin');
  });

  it('explains a wrong password in plain words', async () => {
    const app = renderRouter(routes, { initialUrl: '/sign-in' });
    await signIn('ana@cafe.test', 'wrong');
    expect(screen.getByText('That email and password don’t match.')).toBeTruthy();
    expect(app.getPathname()).toBe('/sign-in');
  });

  it('a store login with no store is signed back out', async () => {
    renderRouter(routes, { initialUrl: '/sign-in' });
    await signIn('lost@store.test', 'right');
    expect(screen.getByText(/isn’t linked to a store yet/)).toBeTruthy();
    expect(mockAuth.signOut).toHaveBeenCalled();
  });

  it('asks for an email before sending a reset link', async () => {
    renderRouter(routes, { initialUrl: '/sign-in' });
    await act(async () => fireEvent.press(await screen.findByText('Forgot password?')));
    expect(screen.getByText(/Type your email above/)).toBeTruthy();
    fireEvent.changeText(screen.getByLabelText('Email'), 'ana@cafe.test');
    await act(async () => fireEvent.press(screen.getByText('Forgot password?')));
    expect(mockAuth.reset).toHaveBeenCalled();
    expect(screen.getByText(/a reset link is on its way/)).toBeTruthy();
  });

  it('reopens a saved sign-in without showing the sign-in screen', async () => {
    mockAuth.session = { user: { id: 'u-ana', email: 'ana@cafe.test' } };
    const app = renderRouter(routes, { initialUrl: '/' });
    await act(async () => {});
    expect(app.getPathname()).toBe('/store');
  });
});

describe('sign-in messages', () => {
  it.each([
    ['Invalid login credentials', 'That email and password don’t match.'],
    ['Email not confirmed', 'Open the invite email from Nono José first, then sign in.'],
    ['Request rate limit reached', 'Too many tries. Wait a minute, then try again.'],
    [
      'TypeError: Network request failed',
      'Can’t reach Nono José right now. Check your connection and try again.',
    ],
    ['something else', 'Sign-in didn’t work. Try again, or ask your Nono José rep.'],
  ])('%s', (raw, plain) => expect(signInError(raw)).toBe(plain));
});
