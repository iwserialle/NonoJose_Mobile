import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { signInError } from '@/lib/auth-messages';
import { supabase } from '@/lib/supabase';

export type Role = 'store' | 'rep' | 'admin';

export type SessionUser = {
  role: Role;
  name: string;
  email: string;
  /** The store's business name (store logins only). */
  storeName?: string;
  /** The database ids, for real logins (absent on sample logins). */
  id?: string;
  storeId?: string;
  /** 'server' = a real account; 'sample' = a test login on sample data. */
  source: 'server' | 'sample';
};

// Sample people for testing on sample data. Each one opens the app as that
// login would. Only offered in the Dev and Test apps (see lib/variant).
export const SAMPLE_USERS: Record<Role, SessionUser> = {
  store: {
    role: 'store',
    name: 'Ana López',
    email: 'ana@sample-cafe.test',
    storeName: 'Café Parkway (sample)',
    source: 'sample',
  },
  rep: {
    role: 'rep',
    name: 'Marco Díaz (sample rep)',
    email: 'marco@nonojose.test',
    source: 'sample',
  },
  admin: {
    role: 'admin',
    name: 'Nono José office (sample)',
    email: 'office@nonojose.test',
    source: 'sample',
  },
};

export const ROLE_HOME: Record<Role, '/store' | '/rep' | '/admin'> = {
  store: '/store',
  rep: '/rep',
  admin: '/admin',
};

type Session = {
  user: SessionUser | null;
  /** False while a saved sign-in is being restored at start-up. */
  ready: boolean;
  signInAs: (role: Role) => void;
  /** Real sign-in. Resolves to the signed-in user, or a plain-English error. */
  signInWithEmail: (
    email: string,
    password: string,
  ) => Promise<{ user: SessionUser } | { error: string }>;
  /** Emails a password reset link. Resolves to an error message, or null when sent. */
  resetPassword: (email: string) => Promise<string | null>;
  signOut: () => void;
};

const SessionContext = createContext<Session | null>(null);

/** Reads the login's role and (for stores) its store from the database. */
async function loadUser(id: string, email: string): Promise<SessionUser> {
  if (!supabase) throw new Error('no backend');
  const { data: profile, error } = await supabase
    .from('profiles')
    .select('role, full_name')
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  if (!profile) throw new Error('no profile');

  const user: SessionUser = {
    id,
    role: profile.role as Role,
    name: profile.full_name || email,
    email,
    source: 'server',
  };
  if (user.role !== 'store') return user;

  const { data: member, error: memberError } = await supabase
    .from('store_members')
    .select('store_id, stores(legal_name, dba)')
    .eq('user_id', id)
    .limit(1)
    .maybeSingle();
  if (memberError) throw memberError;
  if (!member) throw new Error('no store');
  const store = (Array.isArray(member.stores) ? member.stores[0] : member.stores) as
    { legal_name: string; dba: string | null } | null | undefined;
  return { ...user, storeId: member.store_id, storeName: store?.dba || store?.legal_name };
}

export function SessionProvider({
  children,
  initialRole,
  initialUser,
}: {
  children: ReactNode;
  initialRole?: Role;
  /** Tests only: open already signed in as this person. */
  initialUser?: SessionUser;
}) {
  const [user, setUser] = useState<SessionUser | null>(
    initialUser ?? (initialRole ? SAMPLE_USERS[initialRole] : null),
  );
  // With no database (or a sample login passed in), there is nothing to restore.
  const preset = !!(initialRole || initialUser);
  const [ready, setReady] = useState(!supabase || preset);

  useEffect(() => {
    if (!supabase || preset) return;
    let live = true;
    supabase.auth
      .getSession()
      .then(async ({ data }) => {
        const s = data.session;
        if (s && live) setUser(await loadUser(s.user.id, s.user.email ?? ''));
      })
      .catch(() => supabase?.auth.signOut())
      .finally(() => live && setReady(true));
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT' && live) {
        setUser((u) => (u?.source === 'server' ? null : u));
      }
    });
    return () => {
      live = false;
      sub.subscription.unsubscribe();
    };
  }, [preset]);

  const signInWithEmail = useCallback<Session['signInWithEmail']>(async (email, password) => {
    if (!supabase) return { error: 'Real sign-in isn’t switched on in this version yet.' };
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error || !data.user) return { error: signInError(error?.message) };
    try {
      const next = await loadUser(data.user.id, data.user.email ?? email.trim());
      setUser(next);
      return { user: next };
    } catch (e) {
      await supabase.auth.signOut();
      return { error: signInError(e instanceof Error ? e.message : String(e)) };
    }
  }, []);

  const resetPassword = useCallback<Session['resetPassword']>(async (email) => {
    if (!supabase) return 'Password reset isn’t switched on in this version yet.';
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
    return error ? signInError(error.message) : null;
  }, []);

  const value = useMemo<Session>(
    () => ({
      user,
      ready,
      signInAs: (role) => setUser(SAMPLE_USERS[role]),
      signInWithEmail,
      resetPassword,
      signOut: () => {
        if (user?.source === 'server') supabase?.auth.signOut();
        setUser(null);
      },
    }),
    [user, ready, signInWithEmail, resetPassword],
  );
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const s = useContext(SessionContext);
  if (!s) throw new Error('useSession must be used inside SessionProvider');
  return s;
}
