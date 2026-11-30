import { showTestLogins } from '@/lib/variant';

const loadConfig = (variant?: string, projectId?: string) => {
  const before = { ...process.env };
  if (variant) process.env.APP_VARIANT = variant;
  else delete process.env.APP_VARIANT;
  if (projectId) process.env.EAS_PROJECT_ID = projectId;
  else delete process.env.EAS_PROJECT_ID;
  let cfg: {
    extra?: { variant?: string; eas?: { projectId?: string } };
    updates?: { url?: string };
  };
  jest.isolateModules(() => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    cfg = require('../../app.config').default;
  });
  process.env = before;
  return cfg!;
};

describe('app variants', () => {
  it('hides the test logins only in the production app', () => {
    expect(showTestLogins('development')).toBe(true);
    expect(showTestLogins('test')).toBe(true);
    expect(showTestLogins('production')).toBe(false);
  });

  it('passes the variant and the Expo project ID into the app config', () => {
    expect(loadConfig('production').extra?.variant).toBe('production');
    expect(loadConfig().extra?.variant).toBe('development');
    const withId = loadConfig('test', 'abc-123');
    expect(withId.extra?.eas?.projectId).toBe('abc-123');
    expect(withId.updates?.url).toBe('https://u.expo.dev/abc-123');
  });
});
