import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

import { SAMPLE_REP_STORES, SAMPLE_STOPS, type RepStore } from '@/data/rep';
import type { PayMethod, Stop } from '@/lib/rep-rules';

export type NewStore = {
  name: string;
  city: string;
  ownerName: string;
  ownerEmail: string;
};

type RepState = {
  stores: RepStore[];
  addStore: (s: NewStore) => void;
  stops: Stop[];
  /** Record payment (if any is due) and mark the stop delivered. */
  completeStop: (id: string, method?: PayMethod) => void;
};

const RepContext = createContext<RepState | null>(null);

/** The Sales Rep's stores and route, kept in memory on sample data. */
export function RepProvider({ children }: { children: ReactNode }) {
  const [stores, setStores] = useState(SAMPLE_REP_STORES);
  const [stops, setStops] = useState(SAMPLE_STOPS);

  const value = useMemo<RepState>(
    () => ({
      stores,
      addStore: (s) =>
        setStores((list) => [
          {
            id: `st-new-${list.length + 1}`,
            name: s.name,
            city: s.city,
            lastOrderDays: null,
            lastLogin: 'invite sent',
            ownerName: s.ownerName,
            ownerEmail: s.ownerEmail,
          },
          ...list,
        ]),
      stops,
      completeStop: (id, method) =>
        setStops((list) =>
          list.map((s) =>
            s.id === id
              ? { ...s, collectedBy: s.prepaid ? undefined : method, deliveredAt: new Date() }
              : s,
          ),
        ),
    }),
    [stores, stops],
  );
  return <RepContext.Provider value={value}>{children}</RepContext.Provider>;
}

export function useRep() {
  const v = useContext(RepContext);
  if (!v) throw new Error('useRep must be inside RepProvider');
  return v;
}
