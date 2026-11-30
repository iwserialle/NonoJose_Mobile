import type { Stop } from '@/lib/rep-rules';

// Sample data for the Sales Rep login. Real stores, routes and payments come
// from the server in the next phase.

export type RepStore = {
  id: string;
  name: string;
  city: string;
  /** Days since the last order; null for a store that has not ordered yet. */
  lastOrderDays: number | null;
  lastLogin: string;
  ownerName?: string;
  ownerEmail?: string;
};

export const REP_AREA = 'East County';
export const REP_ROUTE_WEEKDAYS = [5]; // Fridays

export const SAMPLE_REP_STORES: RepStore[] = [
  { id: 'st-1', name: 'Sample Café', city: 'El Cajon', lastOrderDays: 5, lastLogin: 'today' },
  { id: 'st-2', name: 'Corner Market', city: 'La Mesa', lastOrderDays: 9, lastLogin: 'yesterday' },
  {
    id: 'st-3',
    name: 'Lakeside Grocery',
    city: 'Lakeside',
    lastOrderDays: 7,
    lastLogin: '2 days ago',
  },
  {
    id: 'st-4',
    name: 'Fletcher Coffee',
    city: 'El Cajon',
    lastOrderDays: 12,
    lastLogin: '4 days ago',
  },
  { id: 'st-5', name: 'Alpine Bakery', city: 'Alpine', lastOrderDays: 10, lastLogin: 'last week' },
  { id: 'st-6', name: 'Rancho Market', city: 'Santee', lastOrderDays: 6, lastLogin: 'today' },
  { id: 'st-7', name: 'Morning Brew', city: 'Santee', lastOrderDays: 26, lastLogin: '3 weeks ago' },
  {
    id: 'st-8',
    name: 'Bean & Leaf',
    city: 'Lakeside',
    lastOrderDays: 24,
    lastLogin: '2 weeks ago',
  },
  {
    id: 'st-9',
    name: 'Main St Deli',
    city: 'El Cajon',
    lastOrderDays: 41,
    lastLogin: 'over a month ago',
  },
];

/** The next route day's deliveries, in driving order. */
export const SAMPLE_STOPS: Stop[] = [
  {
    id: 's1',
    storeName: 'Sample Café',
    city: 'El Cajon',
    orderNumber: 1042,
    qty: 120,
    prepaid: true,
  },
  {
    id: 's2',
    storeName: 'Corner Market',
    city: 'La Mesa',
    orderNumber: 1038,
    qty: 100,
    prepaid: false,
  },
  {
    id: 's3',
    storeName: 'Rancho Market',
    city: 'Santee',
    orderNumber: 1039,
    qty: 140,
    prepaid: true,
  },
  {
    id: 's4',
    storeName: 'Alpine Bakery',
    city: 'Alpine',
    orderNumber: 1040,
    qty: 110,
    prepaid: false,
  },
  {
    id: 's5',
    storeName: 'Fletcher Coffee',
    city: 'El Cajon',
    orderNumber: 1041,
    qty: 120,
    prepaid: true,
  },
  {
    id: 's6',
    storeName: 'Lakeside Grocery',
    city: 'Lakeside',
    orderNumber: 1043,
    qty: 120,
    prepaid: true,
  },
];

/** Where the rep loads up before the route. */
export const ROUTE_START = '415 Fletcher Pkwy, El Cajon, CA 92020';

/** The agreements a new store signs, from the agreement packet (titles only for now). */
export const AGREEMENTS = [
  'Terms of sale',
  'Storage and cooking guide',
  'Release of liability',
  'Resale certificate',
];
