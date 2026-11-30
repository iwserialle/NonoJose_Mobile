// Sample notifications for the Store login. Real ones come from the server
// as push notifications and are listed here too.
export type NoticeKind =
  'confirmed' | 'reminder' | 'delivered' | 'payment' | 'on_the_way' | 'ready';

export type Notice = {
  id: string;
  kind: NoticeKind;
  title: string;
  body: string;
  when: string;
  unread: boolean;
  orderId?: string;
};

export const SAMPLE_NOTICES: Notice[] = [
  {
    id: 'n1',
    kind: 'confirmed',
    title: 'Order confirmed',
    when: '8:02 AM',
    body: 'Order #1042 for Fri, Dec 4 is confirmed. 120 empanadas.',
    unread: true,
    orderId: 'o-1042',
  },
  {
    id: 'n2',
    kind: 'reminder',
    title: 'Order by Wednesday',
    when: 'Yesterday',
    body: 'Your rep is in East County on Friday. Order by Wed 11:00 AM to make that delivery.',
    unread: true,
  },
  {
    id: 'n3',
    kind: 'delivered',
    title: 'Picked up',
    when: 'Nov 20',
    body: 'Order #1031 was picked up at Parkway Plaza. Keep frozen until cooking.',
    unread: false,
    orderId: 'o-1031',
  },
  {
    id: 'n4',
    kind: 'payment',
    title: 'Payment received',
    when: 'Nov 17',
    body: '$240.00 paid by card. Your receipt is in Orders.',
    unread: false,
    orderId: 'o-1031',
  },
  {
    id: 'n5',
    kind: 'on_the_way',
    title: 'On the way',
    when: 'Nov 5',
    body: 'Your rep is on the East County route. Expected between 10 AM and 1 PM.',
    unread: false,
    orderId: 'o-1028',
  },
];
