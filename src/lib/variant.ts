import Constants from 'expo-constants';

export type AppVariant = 'development' | 'test' | 'production';

/** Which app this is: Dev, Test or the real store app (set by APP_VARIANT at build time). */
export const APP_VARIANT: AppVariant =
  (Constants.expoConfig?.extra?.variant as AppVariant | undefined) ?? 'development';

/** The sample "test login" buttons exist only in the Dev and Test apps, never in production. */
export const showTestLogins = (variant: AppVariant) => variant !== 'production';
export const SHOW_TEST_LOGINS = showTestLogins(APP_VARIANT);
