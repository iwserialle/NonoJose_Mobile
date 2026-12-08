// Sample data for the Admin (office) login, from the approved mockups.
// Real numbers come from the server in the next phase.

export type AdminOrder = {
  number: number;
  store: string;
  date: Date;
  how: 'pickup' | 'delivery';
  area: string;
  qty: number;
  totalCents: number;
  paid: boolean;
};

export const REPS = [
  { id: 'r1', name: 'Marco Díaz (sample)', areas: 'East County · South Bay', salesCents: 610000 },
  {
    id: 'r2',
    name: 'Rep 2 (sample)',
    areas: 'San Diego · Northeast SD · Northwest SD',
    salesCents: 374000,
  },
];

export type AdminStore = {
  name: string;
  area: string;
  repId: string;
  /** Days since last order; null when the store is new. */
  lastOrderDays: number | null;
  lastLogin: string;
  pays: 'At checkout' | 'On delivery';
  needsReview?: boolean;
};

export const ADMIN_STORES: AdminStore[] = [
  {
    name: 'Sample Café',
    area: 'East County',
    repId: 'r1',
    lastOrderDays: 5,
    lastLogin: 'today',
    pays: 'At checkout',
  },
  {
    name: 'Corner Market',
    area: 'South Bay',
    repId: 'r1',
    lastOrderDays: 9,
    lastLogin: 'yesterday',
    pays: 'On delivery',
  },
  {
    name: 'Fletcher Coffee',
    area: 'East County',
    repId: 'r1',
    lastOrderDays: 12,
    lastLogin: '4 days ago',
    pays: 'At checkout',
  },
  {
    name: 'Rancho Market',
    area: 'San Diego',
    repId: 'r2',
    lastOrderDays: 6,
    lastLogin: 'today',
    pays: 'At checkout',
  },
  {
    name: 'Alpine Bakery',
    area: 'San Diego',
    repId: 'r2',
    lastOrderDays: 10,
    lastLogin: 'last week',
    pays: 'On delivery',
  },
  {
    name: 'Morning Brew',
    area: 'Northeast SD',
    repId: 'r2',
    lastOrderDays: 26,
    lastLogin: '3 weeks ago',
    pays: 'At checkout',
  },
  {
    name: 'Bean & Leaf',
    area: 'Northwest SD',
    repId: 'r2',
    lastOrderDays: 24,
    lastLogin: '2 weeks ago',
    pays: 'On delivery',
  },
  {
    name: 'Main St Deli',
    area: 'South Bay',
    repId: 'r1',
    lastOrderDays: 41,
    lastLogin: 'over a month ago',
    pays: 'At checkout',
  },
  {
    name: 'Sunrise Coffee',
    area: 'East County',
    repId: 'r1',
    lastOrderDays: null,
    lastLogin: 'today',
    pays: 'At checkout',
    needsReview: true,
  },
];

const d = (m: number, day: number) => new Date(2026, m, day);

export const ADMIN_ORDERS: AdminOrder[] = [
  {
    number: 1042,
    store: 'Sample Café',
    date: d(11, 4),
    how: 'delivery',
    area: 'East County',
    qty: 120,
    totalCents: 24000,
    paid: true,
  },
  {
    number: 1041,
    store: 'Fletcher Coffee',
    date: d(11, 4),
    how: 'delivery',
    area: 'East County',
    qty: 120,
    totalCents: 24000,
    paid: true,
  },
  {
    number: 1040,
    store: 'Alpine Bakery',
    date: d(11, 3),
    how: 'delivery',
    area: 'San Diego',
    qty: 110,
    totalCents: 22000,
    paid: false,
  },
  {
    number: 1039,
    store: 'Rancho Market',
    date: d(11, 3),
    how: 'delivery',
    area: 'San Diego',
    qty: 140,
    totalCents: 28000,
    paid: true,
  },
  {
    number: 1038,
    store: 'Corner Market',
    date: d(11, 2),
    how: 'delivery',
    area: 'South Bay',
    qty: 100,
    totalCents: 20000,
    paid: false,
  },
  {
    number: 1037,
    store: 'Sunrise Coffee',
    date: d(11, 1),
    how: 'pickup',
    area: 'Parkway Plaza',
    qty: 100,
    totalCents: 20000,
    paid: false,
  },
  {
    number: 1036,
    store: 'Main St Deli',
    date: d(10, 18),
    how: 'delivery',
    area: 'South Bay',
    qty: 120,
    totalCents: 24000,
    paid: true,
  },
];

/** Empanadas (and jars) to make, per flavor per day, for the week. */
export const PRODUCTION_DAYS = [d(11, 1), d(11, 2), d(11, 3), d(11, 4)];
export const PRODUCTION: { flavor: string; perDay: number[] }[] = [
  { flavor: 'Beef · Carne', perDay: [180, 140, 220, 90] },
  { flavor: 'Chicken · Pollo', perDay: [170, 120, 200, 80] },
  { flavor: 'Ham & cheese', perDay: [90, 60, 110, 50] },
  { flavor: 'Spinach & mozzarella', perDay: [60, 50, 80, 40] },
  { flavor: 'Humita', perDay: [40, 30, 40, 30] },
  { flavor: 'Egg, bacon & cheese', perDay: [40, 40, 30, 20] },
  { flavor: 'Other flavors', perDay: [40, 40, 30, 30] },
  { flavor: 'Chimichurri jars', perDay: [6, 4, 8, 3] },
];

export const DASHBOARD = {
  month: 'November 2026',
  salesCents: 984000,
  empanadas: 4920,
  owedCents: 112000,
  costsCents: 431000,
  deliveries: 31,
};

export type Area = { name: string; weekday: number | null; zips: string; rep: string };

// Route days from Nono José (11/30). The cities and ZIP codes in each area are not set yet.
export const AREAS: Area[] = [
  { name: 'Northeast SD', weekday: 1, zips: 'ZIPs to confirm', rep: 'Rep 2 (sample)' },
  { name: 'Northwest SD', weekday: 2, zips: 'ZIPs to confirm', rep: 'Rep 2 (sample)' },
  { name: 'South Bay', weekday: 3, zips: 'ZIPs to confirm', rep: 'Marco Díaz (sample)' },
  { name: 'San Diego', weekday: 4, zips: 'ZIPs to confirm', rep: 'Rep 2 (sample)' },
  { name: 'East County', weekday: 5, zips: 'ZIPs to confirm', rep: 'Marco Díaz (sample)' },
  {
    name: 'Pickup · Parkway Plaza',
    weekday: null,
    zips: '415 Fletcher Pkwy food court',
    rep: 'No rep',
  },
];

/** This week's deliveries and pickups by day (dashboard table). */
export const WEEK_DELIVERIES = [
  {
    date: d(11, 1),
    area: 'Pickup · Parkway Plaza',
    rep: '—',
    stores: 3,
    qty: 340,
    owedCents: 20000,
  },
  {
    date: d(11, 2),
    area: 'South Bay',
    rep: 'Marco Díaz (sample)',
    stores: 4,
    qty: 480,
    owedCents: 20000,
  },
  {
    date: d(11, 3),
    area: 'San Diego',
    rep: 'Rep 2 (sample)',
    stores: 5,
    qty: 620,
    owedCents: 24000,
  },
  {
    date: d(11, 4),
    area: 'East County',
    rep: 'Marco Díaz (sample)',
    stores: 6,
    qty: 710,
    owedCents: 42000,
  },
];
