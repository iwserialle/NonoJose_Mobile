import { act, fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';

import RootLayout from '@/app/_layout';
import Index from '@/app/index';
import SignIn from '@/app/sign-in';
import RepLayout from '@/app/rep/_layout';
import RepTabs from '@/app/rep/(tabs)/_layout';
import Collect from '@/app/rep/(tabs)/collect';
import Deck from '@/app/rep/(tabs)/deck';
import RepStores from '@/app/rep/(tabs)/index';
import Route from '@/app/rep/(tabs)/route';
import RepAccount from '@/app/rep/account';
import Present from '@/app/rep/present';
import SignUp from '@/app/rep/signup';

jest.mock('expo-font', () => ({
  ...jest.requireActual('expo-font'),
  useFonts: () => [true, null],
}));

jest.mock('expo-image-picker', () => ({
  requestCameraPermissionsAsync: async () => ({ granted: true }),
  launchCameraAsync: async () => ({ canceled: false, assets: [{ uri: 'file:///photo.jpg' }] }),
  launchImageLibraryAsync: async () => ({ canceled: false, assets: [{ uri: 'file:///pick.jpg' }] }),
}));

// Open the app already signed in as the sample rep.
jest.mock('@/state/session', () => {
  const actual = jest.requireActual('@/state/session');
  return {
    ...actual,
    SessionProvider: ({ children }: { children: React.ReactNode }) =>
      actual.SessionProvider({ children, initialRole: 'rep' }),
  };
});

const routes = {
  _layout: RootLayout,
  index: Index,
  'sign-in': SignIn,
  'rep/_layout': RepLayout,
  'rep/(tabs)/_layout': RepTabs,
  'rep/(tabs)/index': RepStores,
  'rep/(tabs)/route': Route,
  'rep/(tabs)/collect': Collect,
  'rep/(tabs)/deck': Deck,
  'rep/signup': SignUp,
  'rep/present': Present,
  'rep/account': RepAccount,
};

// Monday Nov 30 2026, 8 AM.
beforeEach(() => jest.useFakeTimers({ now: new Date(2026, 10, 30, 8, 0), advanceTimers: true }));
afterEach(() => jest.useRealTimers());

const type = (id: string, text: string) => fireEvent.changeText(screen.getByTestId(id), text);

describe('sales rep on sample data', () => {
  it('My stores counts stores by how recently they ordered', async () => {
    renderRouter(routes, { initialUrl: '/rep' });
    expect(await screen.findByText('My stores')).toBeTruthy();
    expect(screen.getByLabelText('6 Active')).toBeTruthy();
    expect(screen.getByLabelText('2 At risk')).toBeTruthy();
    expect(screen.getByLabelText('1 Inactive')).toBeTruthy();
    expect(screen.getByText('Main St Deli')).toBeTruthy();
  });

  it('signs up a store in five steps and adds it to My stores', async () => {
    const app = renderRouter(routes, { initialUrl: '/rep' });
    fireEvent.press(await screen.findByTestId('sign-up-store'));
    expect(app.getPathname()).toBe('/rep/signup');
    expect(screen.getByTestId('signup-next')).toBeDisabled();

    type('field-name', 'Taco Corner');
    type('field-city', 'El Cajon');
    fireEvent.press(screen.getByTestId('signup-next'));

    type('field-ownerName', 'Rosa Ruiz');
    type('field-ownerEmail', 'not-an-email');
    expect(screen.getByTestId('signup-next')).toBeDisabled();
    type('field-ownerEmail', 'rosa@tacocorner.test');
    fireEvent.press(screen.getByTestId('signup-next'));

    expect(screen.getByText('Step 3 of 5 · Taco Corner')).toBeTruthy();
    await act(async () => fireEvent.press(screen.getByTestId('photo-permit')));
    type('field-permitNumber', '123-456789');
    fireEvent.press(screen.getByTestId('signup-next'));

    await act(async () => fireEvent.press(screen.getByText('Choose from photos instead')));
    fireEvent.press(screen.getByTestId('signup-next'));

    // Agreements, the owner's name (filled in from step 2) and a finger signature.
    expect(screen.getByTestId('field-signedName').props.value).toBe('Rosa Ruiz');
    for (let i = 0; i < 4; i++) fireEvent.press(screen.getByTestId(`agree-${i}`));
    expect(screen.getByTestId('signup-next')).toBeDisabled();
    const pad = screen.getByTestId('signature-pad');
    fireEvent(pad, 'responderGrant', { nativeEvent: { locationX: 10, locationY: 40 } });
    fireEvent(pad, 'responderMove', { nativeEvent: { locationX: 60, locationY: 20 } });
    fireEvent(pad, 'responderRelease', { nativeEvent: {} });
    fireEvent.press(screen.getByTestId('signup-next'));

    expect(screen.getByText('Taco Corner is signed up')).toBeTruthy();
    fireEvent.press(screen.getByText('Back to my stores'));
    expect(await screen.findByText('Taco Corner')).toBeTruthy();
    expect(screen.getByText(/App invite sent to rosa@tacocorner.test/)).toBeTruthy();
  });

  it('collects payment at a stop and marks it delivered', async () => {
    const app = renderRouter(routes, { initialUrl: '/rep/route' });
    expect(await screen.findByText('Thursday, Dec 3')).toBeTruthy();
    expect(screen.getByLabelText('$420 To collect')).toBeTruthy();

    // Stop 1 was paid by card: just mark it delivered.
    fireEvent.press(screen.getByTestId('stop-s1'));
    expect(app.getPathname()).toBe('/rep/collect');
    fireEvent.press(screen.getByText('Mark delivered'));

    fireEvent.press(await screen.findByTestId('stop-s2'));
    expect(screen.getByText('Charge $200.00 with Tap to Pay')).toBeTruthy();
    fireEvent.press(screen.getByTestId('method-cash'));
    fireEvent.press(screen.getByText('Record $200.00 in cash'));

    expect(await screen.findByLabelText('$220 To collect')).toBeTruthy();
    expect(
      screen.getByLabelText(/Stop 2, Corner Market, 100 empanadas, Delivered .*, Cash/),
    ).toBeTruthy();
  });

  it('flips through the deck and presents it full screen', async () => {
    const app = renderRouter(routes, { initialUrl: '/rep/deck' });
    expect(await screen.findByText('1 of 11 · Cover')).toBeTruthy();
    fireEvent.press(screen.getByLabelText('Next slide'));
    expect(screen.getByText('2 of 11 · Our story')).toBeTruthy();
    fireEvent.press(screen.getByText('Present full screen'));
    expect(app.getPathname()).toBe('/rep/present');
    expect(screen.getByText('A grandfather’s recipe, shared with your customers')).toBeTruthy();
  });
});
