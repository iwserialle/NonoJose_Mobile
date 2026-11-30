import { Redirect } from 'expo-router';

import { ROLE_HOME, useSession } from '@/state/session';

/** Opens each person's own home: the sign-in screen until someone signs in. */
export default function Index() {
  const { user } = useSession();
  return <Redirect href={user ? ROLE_HOME[user.role] : '/sign-in'} />;
}
