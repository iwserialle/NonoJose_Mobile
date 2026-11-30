import { canChange, orderDeadline } from '@/lib/order-rules';

export type AdminStatus = 'done' | 'final' | 'open';

/** Done once the day has passed, final once changes are closed (48 h before 11 AM), else open. */
export function orderStatus(day: Date, now: Date): AdminStatus {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (day < start) return 'done';
  return canChange(day, now) ? 'open' : 'final';
}

export const ADMIN_STATUS_LABEL: Record<AdminStatus, string> = {
  done: 'Done',
  final: 'Final',
  open: 'Confirmed',
};

const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** "Tue 11 AM": when orders close for an area's route weekday. */
export function cutoffLabel(weekday: number): string {
  // Any date with that weekday works; the deadline is always 2 days earlier at 11 AM.
  const day = new Date(2026, 10, 1 + ((weekday - 0 + 7) % 7)); // Nov 1 2026 is a Sunday
  const dl = orderDeadline(day);
  return `${WD[dl.getDay()]} ${dl.getHours() % 12 || 12} ${dl.getHours() < 12 ? 'AM' : 'PM'}`;
}

export const WEEKDAY_LONG = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

/** Rows to CSV text (quotes any cell with a comma or quote). */
export function toCsv(rows: (string | number)[][]): string {
  return rows
    .map((r) =>
      r
        .map((v) => {
          const s = String(v);
          return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
        })
        .join(','),
    )
    .join('\n');
}
