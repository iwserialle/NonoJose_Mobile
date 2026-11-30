import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

import { ADMIN_STORES, type AdminStore } from '@/data/admin';

type AdminState = {
  stores: AdminStore[];
  approve: (name: string) => void;
  hidden: string[];
  toggleFlavor: (id: string) => void;
};

const AdminContext = createContext<AdminState | null>(null);

/** Office state on sample data: store approvals and which flavors are on sale. */
export function AdminProvider({ children }: { children: ReactNode }) {
  const [stores, setStores] = useState(ADMIN_STORES);
  const [hidden, setHidden] = useState<string[]>(['emp-apple-pie']);
  const value = useMemo<AdminState>(
    () => ({
      stores,
      approve: (name) =>
        setStores((l) => l.map((s) => (s.name === name ? { ...s, needsReview: false } : s))),
      hidden,
      toggleFlavor: (id) =>
        setHidden((h) => (h.includes(id) ? h.filter((x) => x !== id) : [...h, id])),
    }),
    [stores, hidden],
  );
  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export function useAdmin() {
  const v = useContext(AdminContext);
  if (!v) throw new Error('useAdmin must be inside AdminProvider');
  return v;
}
