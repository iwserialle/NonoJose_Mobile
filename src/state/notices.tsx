import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

import { SAMPLE_NOTICES, type Notice } from '@/data/notifications';

type Notices = { notices: Notice[]; unread: number; markAllRead: () => void };

const NoticesContext = createContext<Notices | null>(null);

export function NoticesProvider({ children }: { children: ReactNode }) {
  const [notices, setNotices] = useState(SAMPLE_NOTICES);
  const value = useMemo<Notices>(
    () => ({
      notices,
      unread: notices.filter((n) => n.unread).length,
      markAllRead: () => setNotices((prev) => prev.map((n) => ({ ...n, unread: false }))),
    }),
    [notices],
  );
  return <NoticesContext.Provider value={value}>{children}</NoticesContext.Provider>;
}

export function useNotices() {
  const n = useContext(NoticesContext);
  if (!n) throw new Error('useNotices must be used inside NoticesProvider');
  return n;
}
