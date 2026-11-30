import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { AdminButton, AdminPage, Kpi, Section } from '@/components/admin';
import { Body, Pill } from '@/components/ui';
import { AREAS } from '@/data/admin';
import { PRODUCTS } from '@/data/products';
import { cutoffLabel, WEEKDAY_LONG } from '@/lib/admin-rules';
import { formatCents, WHOLESALE_RULES } from '@/lib/order-rules';
import { useAdmin } from '@/state/admin';
import { useTheme } from '@/theme';

/** Admin Products, prices and delivery areas. */
export default function AdminProducts() {
  const { c } = useTheme();
  const { hidden, toggleFlavor } = useAdmin();
  const [note, setNote] = useState<string | null>(null);
  const soon = (what: string) =>
    setNote(`${what} opens with the server. For now the list comes from the sample data.`);

  return (
    <AdminPage title="Products, prices and delivery areas" sub="Changes apply to new orders only">
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
        <Kpi
          size={26}
          label="Wholesale price"
          value={formatCents(WHOLESALE_RULES.pricePerEmpanadaCents)}
          sub="per empanada, any flavor"
          color={c.highlight}
        />
        <Kpi
          size={26}
          label="Minimum order"
          value={String(WHOLESALE_RULES.minEmpanadas)}
          sub="mix and match"
        />
        <Kpi
          size={26}
          label="Lead time"
          value={`${WHOLESALE_RULES.leadTimeHours} hours`}
          sub="pickup and delivery"
        />
        <Kpi size={26} label="Chimichurri jar" value="[Price]" sub="8 oz" />
      </View>
      {note ? (
        <Body muted size={13}>
          {note}
        </Body>
      ) : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 18 }}>
        <Section
          basis={360}
          title="Flavors"
          action={<AdminButton title="Add flavor" onPress={() => soon('Adding a flavor')} />}
        >
          {PRODUCTS.map((p) => {
            const off = hidden.includes(p.id);
            return (
              <View
                key={p.id}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 10,
                  paddingVertical: 6,
                  borderTopWidth: 1,
                  borderTopColor: c.line,
                }}
              >
                <Body size={14} style={{ flex: 1 }}>
                  <Body weight="semibold" size={14}>
                    {p.nameEs && p.kind === 'empanada' ? `${p.name} · ${p.nameEs}` : p.name}
                  </Body>
                  <Body muted size={14}>
                    {' '}
                    · {p.photo ? 'photo ready' : 'needs photo'}
                  </Body>
                </Body>
                <Pressable
                  testID={`toggle-${p.id}`}
                  accessibilityRole="switch"
                  accessibilityState={{ checked: !off }}
                  accessibilityLabel={`${p.name} on sale`}
                  onPress={() => toggleFlavor(p.id)}
                  style={{ minHeight: 44, justifyContent: 'center' }}
                >
                  <Pill text={off ? 'Hidden' : 'On sale'} color={off ? c.muted : c.ok} />
                </Pressable>
              </View>
            );
          })}
        </Section>
        <Section
          basis={360}
          title="Delivery areas"
          action={<AdminButton title="Add area" onPress={() => soon('Adding an area')} />}
        >
          {AREAS.map((a) => (
            <View
              key={a.name}
              style={{ paddingVertical: 10, borderTopWidth: 1, borderTopColor: c.line }}
            >
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                <Body weight="semibold" size={14}>
                  {a.name}
                </Body>
                <Body weight="bold" size={14} style={{ color: c.highlight }}>
                  {a.weekday === null ? 'Mon–Sat' : WEEKDAY_LONG[a.weekday]}
                </Body>
              </View>
              <Body muted size={12} style={{ paddingTop: 2 }}>
                {a.zips} · {a.rep} · order by{' '}
                {a.weekday === null ? '48 h ahead' : cutoffLabel(a.weekday)}
              </Body>
            </View>
          ))}
        </Section>
      </View>
    </AdminPage>
  );
}
