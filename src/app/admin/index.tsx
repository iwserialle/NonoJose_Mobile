import { router } from 'expo-router';
import { View } from 'react-native';

import { AdminButton, AdminPage, CellText, Kpi, Section, Table } from '@/components/admin';
import { Body } from '@/components/ui';
import { DASHBOARD, REPS, WEEK_DELIVERIES } from '@/data/admin';
import { shortDate } from '@/lib/format';
import { formatCents } from '@/lib/order-rules';
import { countByStatus, storeStatus } from '@/lib/rep-rules';
import { useAdmin } from '@/state/admin';
import { useTheme } from '@/theme';

const money = (cents: number) => formatCents(cents).replace(/\.00$/, '');

/** Admin Dashboard: month totals, this week's deliveries, and each rep. */
export default function AdminDashboard() {
  const { c } = useTheme();
  const { stores } = useAdmin();
  const live = stores.filter((s) => !s.needsReview);
  const counts = countByStatus(live.map((s) => s.lastOrderDays));

  return (
    <AdminPage
      title="Dashboard"
      sub={`${DASHBOARD.month} · sample data`}
      actions={
        <>
          <AdminButton title="This month" />
          <AdminButton
            filled
            title="Production list"
            onPress={() => router.navigate('/admin/production')}
          />
        </>
      }
    >
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
        <Kpi
          label="Sales"
          value={money(DASHBOARD.salesCents)}
          sub={`${DASHBOARD.empanadas.toLocaleString('en-US')} empanadas`}
        />
        <Kpi
          label="Active stores"
          value={String(counts.active)}
          sub={`${counts.at_risk} at risk · ${counts.inactive} inactive`}
        />
        <Kpi
          label="Money owed"
          value={money(DASHBOARD.owedCents)}
          sub="Pay on delivery, not yet collected"
          color={c.bad}
        />
        <Kpi
          label="Costs so far"
          value={money(DASHBOARD.costsCents)}
          sub="Ingredients, boxes, fuel"
        />
        <Kpi label="Deliveries" value={String(DASHBOARD.deliveries)} sub="This month" />
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 18 }}>
        <Section title="Deliveries this week" grow={2} basis={560}>
          <Table
            rowKey={(r) => `${r.date.toDateString()}-${r.area}`}
            rows={WEEK_DELIVERIES}
            columns={[
              {
                key: 'day',
                label: 'Day',
                width: 90,
                render: (r) => <CellText bold>{shortDate(r.date)}</CellText>,
              },
              { key: 'area', label: 'Area', width: 140, render: (r) => r.area },
              { key: 'rep', label: 'Rep', width: 140, render: (r) => r.rep },
              { key: 'stores', label: 'Stores', width: 55, render: (r) => String(r.stores) },
              { key: 'qty', label: 'Empanadas', width: 100, render: (r) => String(r.qty) },
              {
                key: 'owed',
                label: 'To collect',
                width: 80,
                render: (r) => (
                  <CellText bold color={c.highlight}>
                    {money(r.owedCents)}
                  </CellText>
                ),
              },
            ]}
          />
        </Section>
        <Section title="Reps" basis={260}>
          {REPS.map((p) => {
            const mine = live.filter((s) => s.repId === p.id);
            const risk = mine.filter((s) => storeStatus(s.lastOrderDays) === 'at_risk').length;
            return (
              <View
                key={p.id}
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingVertical: 10,
                  borderTopWidth: 1,
                  borderTopColor: c.line,
                }}
              >
                <View>
                  <Body weight="semibold" size={14}>
                    {p.name}
                  </Body>
                  <Body muted size={12}>
                    {mine.length} stores · {risk} at risk
                  </Body>
                </View>
                <Body weight="bold" size={14} style={{ color: c.highlight }}>
                  {money(p.salesCents)}
                </Body>
              </View>
            );
          })}
        </Section>
      </View>
    </AdminPage>
  );
}
