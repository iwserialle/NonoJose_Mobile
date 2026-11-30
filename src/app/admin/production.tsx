import { useState } from 'react';
import { Platform, Share, View } from 'react-native';

import { AdminButton, AdminPage, CellText, Section, Table } from '@/components/admin';
import { Body } from '@/components/ui';
import { PRODUCTION, PRODUCTION_DAYS } from '@/data/admin';
import { orderStatus, toCsv } from '@/lib/admin-rules';
import { weekdayShort } from '@/lib/format';
import { useTheme } from '@/theme';

const MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Admin Production list: what the kitchen makes each day, and which days are final. */
export default function AdminProduction() {
  const { c } = useTheme();
  const [now] = useState(() => new Date());
  const days = PRODUCTION_DAYS.map((d) => ({
    d,
    final: orderStatus(d, now) !== 'open',
    head: `${weekdayShort(d)} ${d.getDate()}`,
  }));
  const finals = days.filter((x) => x.final).map((x) => weekdayShort(x.d));
  const open = days.filter((x) => !x.final).map((x) => weekdayShort(x.d));
  const list = (a: string[]) =>
    a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}` : a[0];
  const rows = PRODUCTION.map((r) => ({ ...r, week: r.perDay.reduce((a, b) => a + b, 0) }));

  const csv = () =>
    toCsv([
      ['Flavor', ...days.map((x) => x.head), 'Week'],
      ...rows.map((r) => [r.flavor, ...r.perDay, r.week]),
    ]);

  const exportCsv = () => {
    if (Platform.OS === 'web') {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([csv()], { type: 'text/csv' }));
      a.download = 'nono-jose-production.csv';
      a.click();
    } else {
      Share.share({ message: csv(), title: 'Production list' });
    }
  };

  return (
    <AdminPage
      title="Production list"
      sub={`Week of ${MO[days[0].d.getMonth()]} ${days[0].d.getDate()} · sample data`}
      actions={
        <>
          <AdminButton title="Export CSV" onPress={exportCsv} />
          {Platform.OS === 'web' ? (
            <AdminButton filled title="Print for kitchen" onPress={() => window.print()} />
          ) : null}
        </>
      }
    >
      <View
        style={{
          padding: 14,
          borderRadius: 12,
          backgroundColor: c.card,
          borderWidth: 1,
          borderColor: c.line,
        }}
      >
        <Body size={14} style={{ lineHeight: 20 }} testID="final-note">
          Orders lock 48 hours before pickup or delivery
          {finals.length ? (
            <>
              , so{' '}
              <Body weight="bold" size={14}>
                {list(finals)} {finals.length > 1 ? 'are' : 'is'} final
              </Body>
            </>
          ) : null}
          .{open.length ? ` ${list(open)} can still change.` : ''}
        </Body>
      </View>
      <Section>
        <Table
          rowKey={(r) => r.flavor}
          rows={rows}
          columns={[
            {
              key: 'f',
              label: 'Flavor',
              width: 190,
              render: (r) => <CellText bold>{r.flavor}</CellText>,
            },
            ...days.map((x, i) => ({
              key: `d${i}`,
              label: x.final ? `${x.head} · final` : x.head,
              width: 100,
              align: 'right' as const,
              render: (r: (typeof rows)[number]) => String(r.perDay[i]),
            })),
            {
              key: 'w',
              label: 'Week',
              width: 80,
              align: 'right',
              render: (r) => (
                <CellText bold align="right" color={c.highlight}>
                  {r.week}
                </CellText>
              ),
            },
          ]}
        />
      </Section>
    </AdminPage>
  );
}
