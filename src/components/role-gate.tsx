import { Redirect } from 'expo-router';
import type { ReactNode } from 'react';

import { ROLE_HOME, useSession, type Role } from '@/state/session';

/** Keeps each login inside its own screens; signed-out people go to sign in. */
export function RoleGate({ role, children }: { role: Role; children: ReactNode }) {
  const { user } = useSession();
  if (!user) return <Redirect href="/sign-in" />;
  if (user.role !== role) return <Redirect href={ROLE_HOME[user.role]} />;
  return <>{children}</>;
}
