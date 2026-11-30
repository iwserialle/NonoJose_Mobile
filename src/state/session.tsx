import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

export type Role = 'store' | 'rep' | 'admin';

export type SessionUser = {
  role: Role;
  name: string;
  email: string;
  /** The store's business name (store logins only). */
  storeName?: string;
};

// Sample people for testing before real sign-in exists. Each one opens the app
// as that login would. Real accounts come with the server (invite-only email).
export const SAMPLE_USERS: Record<Role, SessionUser> = {
  store: {
    role: 'store',
    name: 'Ana López',
    email: 'ana@sample-cafe.test',
    storeName: 'Café Parkway (sample)',
  },
  rep: { role: 'rep', name: 'Marco Díaz (sample rep)', email: 'marco@nonojose.test' },
  admin: { role: 'admin', name: 'Nono José office (sample)', email: 'office@nonojose.test' },
};

export const ROLE_HOME: Record<Role, '/store' | '/rep' | '/admin'> = {
  store: '/store',
  rep: '/rep',
  admin: '/admin',
};

type Session = {
  user: SessionUser | null;
  signInAs: (role: Role) => void;
  signOut: () => void;
};

const SessionContext = createContext<Session | null>(null);

export function SessionProvider({
  children,
  initialRole,
}: {
  children: ReactNode;
  initialRole?: Role;
}) {
  const [user, setUser] = useState<SessionUser | null>(
    initialRole ? SAMPLE_USERS[initialRole] : null,
  );
  const value = useMemo<Session>(
    () => ({
      user,
      signInAs: (role) => setUser(SAMPLE_USERS[role]),
      signOut: () => setUser(null),
    }),
    [user],
  );
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const s = useContext(SessionContext);
  if (!s) throw new Error('useSession must be used inside SessionProvider');
  return s;
}
