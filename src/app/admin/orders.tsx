import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { AdminPage, CellText, Section, Table } from '@/components/admin';
import { Body } from '@/components/ui';
import { ADMIN_ORDERS, type AdminOrder } from '@/data/admin';
import { shortDate } from '@/lib/format';
import { ADMIN_STATUS_LABEL, orderStatus } from '@/lib/admin-rules';
import { formatCents } from '@/lib/order-rules';
import { useTheme } from '@/theme';

type Filter = 'all' | 'unpaid' | 'pickup' | 'delivery' | 'week';
const FILTERS: [Filter, string][] = [
  ['all', 'All'],
  ['unpaid', 'Needs payment'],
  ['pickup', 'Pickup'],
  ['delivery', 'Delivery'],
  ['week', 'This week'],
];

/** Admin Orders and deliveries: search, quick filters, one table. */
export default function AdminOrders() {
  const { c, fonts, radius } = useTheme();
  const { show } = useLocalSearchParams<{ show?: string }>();
  const filter: Filter = FILTERS.some(([k]) => k === show) ? (show as Filter) : 'all';
  const [q, setQ] = useState('');
  const [now] = useState(() => new Date());
  const weekEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7);

  const match = (o: AdminOrder) => {
    const text = q.trim().toLowerCase().replace(/^#/, '');
    if (text && !o.store.toLowerCase().includes(text) && !String(o.number).includes(text))
      return false;
    if (filter === 'unpaid') return !o.paid;
    if (filter === 'pickup' || filter === 'delivery') return o.how === filter;
    if (filter === 'week') return orderStatus(o.date, now) !== 'done' && o.date < weekEnd;
    return true;
  };
  const rows = ADMIN_ORDERS.filter(match);

  return (
    <AdminPage
      title="Orders and deliveries"
      sub="Sample data"
      actions={
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Body muted size={13}>
            Search
          </Body>
          <TextInput
            accessibilityLabel="Search orders"
            placeholder="Store or order #"
            placeholderTextColor={c.muted}
            value={q}
            onChangeText={setQ}
            style={{
              height: 44,
              width: 220,
              borderRadius: 10,
              borderWidth: 1,
              borderColor: c.line,
              backgroundColor: c.card,
              color: c.text,
              paddingHorizontal: 12,
              fontSize: 14,
              fontFamily: fonts.body,
            }}
          />
        </View>
      }
    >
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {FILTERS.map(([k, label]) => {
          const on = k === filter;
          return (
            <Pressable
              key={k}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              onPress={() => router.setParams({ show: k === 'all' ? undefined : k })}
              style={{
                height: 40,
                paddingHorizontal: 14,
                borderRadius: 20,
                justifyContent: 'center',
                borderWidth: 1,
                borderColor: on ? c.button : c.line,
                backgroundColor: on ? c.button : 'transparent',
              }}
            >
              <Text
                style={{
                  fontFamily: fonts.semibold,
                  fontSize: 13,
                  color: on ? c.buttonText : c.text,
                }}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Section>
        <Table
          rowKey={(o) => String(o.number)}
          rows={rows}
          columns={[
            {
              key: 'n',
              label: 'Order',
              width: 70,
              render: (o) => <CellText bold>#{o.number}</CellText>,
            },
            { key: 'store', label: 'Store', width: 150, render: (o) => o.store },
            { key: 'date', label: 'Date', width: 100, render: (o) => shortDate(o.date) },
            {
              key: 'how',
              label: 'How',
              width: 190,
              render: (o) => `${o.how === 'pickup' ? 'Pickup' : 'Delivery'} · ${o.area}`,
            },
            { key: 'qty', label: 'Qty', width: 60, align: 'right', render: (o) => String(o.qty) },
            {
              key: 'total',
              label: 'Total',
              width: 90,
              align: 'right',
              render: (o) => (
                <CellText bold align="right">
                  {formatCents(o.totalCents)}
                </CellText>
              ),
            },
            {
              key: 'pay',
              label: 'Payment',
              width: 110,
              render: (o) => (
                <CellText bold color={o.paid ? c.ok : c.warn}>
                  {o.paid ? 'Paid' : o.how === 'pickup' ? 'On pickup' : 'On delivery'}
                </CellText>
              ),
            },
            {
              key: 'status',
              label: 'Status',
              width: 90,
              render: (o) => ADMIN_STATUS_LABEL[orderStatus(o.date, now)],
            },
          ]}
        />
        {rows.length === 0 ? (
          <Body muted size={14} style={{ padding: 6, borderRadius: radius.sm }}>
            No orders match.
          </Body>
        ) : null}
      </Section>
    </AdminPage>
  );
}
