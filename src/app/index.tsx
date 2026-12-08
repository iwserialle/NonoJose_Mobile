import { Redirect } from 'expo-router';

import { ROLE_HOME, useSession } from '@/state/session';

/** Opens each person's own home: the sign-in screen until someone signs in. */
export default function Index() {
  const { user, ready } = useSession();
  // Wait while a saved sign-in is restored, so a signed-in store doesn't flash the sign-in screen.
  if (!ready) return null;
  return <Redirect href={user ? ROLE_HOME[user.role] : '/sign-in'} />;
}
