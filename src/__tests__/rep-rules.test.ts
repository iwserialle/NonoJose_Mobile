import {
  amountDueCents,
  countByStatus,
  daysAgo,
  mapsUrl,
  nextRouteDay,
  routeTotals,
  storeStatus,
  type Stop,
} from '@/lib/rep-rules';

const stop = (id: string, qty: number, prepaid: boolean, extra: Partial<Stop> = {}): Stop => ({
  id,
  storeName: `Store ${id}`,
  city: 'El Cajon',
  orderNumber: 1,
  qty,
  prepaid,
  ...extra,
});

describe('rep store status', () => {
  it('is active up to 14 days, at risk up to 30, then inactive', () => {
    expect(storeStatus(14)).toBe('active');
    expect(storeStatus(15)).toBe('at_risk');
    expect(storeStatus(30)).toBe('at_risk');
    expect(storeStatus(31)).toBe('inactive');
    expect(storeStatus(null)).toBe('active');
    expect(countByStatus([1, 20, 40, 2])).toEqual({ active: 2, at_risk: 1, inactive: 1 });
    expect(daysAgo(0)).toBe('today');
    expect(daysAgo(1)).toBe('yesterday');
    expect(daysAgo(9)).toBe('9 days ago');
  });
});

describe('route day', () => {
  it('collects $2 per empanada only on orders not paid by card', () => {
    const stops = [stop('a', 120, true), stop('b', 100, false), stop('c', 110, false)];
    expect(routeTotals(stops)).toEqual({ stops: 3, empanadas: 330, toCollectCents: 42000 });
    expect(amountDueCents({ ...stops[1], collectedBy: 'cash' })).toBe(0);
  });

  it('finds the next route day, today included', () => {
    expect(nextRouteDay(new Date(2026, 10, 30, 8), [4]).getDate()).toBe(3); // Mon -> Thu Dec 3
    expect(nextRouteDay(new Date(2026, 11, 3, 15), [4]).getDate()).toBe(3); // Thu stays Thu
  });

  it('puts the stops not yet delivered into one Maps link, in order', () => {
    const url = mapsUrl('Start', [
      stop('a', 1, true, { deliveredAt: new Date() }),
      stop('b', 1, true),
      stop('c', 1, true),
    ]);
    const q = new URL(url).searchParams;
    expect(q.get('origin')).toBe('Start');
    expect(q.get('waypoints')).toBe('Store b, El Cajon, CA');
    expect(q.get('destination')).toBe('Store c, El Cajon, CA');
  });
});
