import { router } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icons';
import { Body, Heading, Label, Pill } from '@/components/ui';
import { REP_AREA, REP_ROUTE_WEEKDAYS, ROUTE_START } from '@/data/rep';
import { clockTime, longDate } from '@/lib/format';
import { formatCents } from '@/lib/order-rules';
import {
  amountDueCents,
  mapsUrl,
  nextRouteDay,
  nextStop,
  PAY_METHOD_LABEL,
  routeTotals,
} from '@/lib/rep-rules';
import { useRep } from '@/state/rep';
import { useTheme } from '@/theme';

const dollars = (cents: number) => formatCents(cents).replace(/\.00$/, '');

/** Rep Route: the route day's stops in order, what to collect, and one Maps link. */
export default function RepRoute() {
  const { c, fonts, radius } = useTheme();
  const insets = useSafeAreaInsets();
  const { stops } = useRep();
  const [day] = useState(() => nextRouteDay(new Date(), REP_ROUTE_WEEKDAYS));
  const totals = routeTotals(stops);
  const next = nextStop(stops);

  const stat = (value: string, label: string, color?: string) => (
    <View
      accessibilityLabel={`${value} ${label}`}
      style={{
        flex: 1,
        padding: 10,
        borderRadius: radius.sm,
        backgroundColor: c.card,
        borderWidth: 1,
        borderColor: c.line,
      }}
    >
      <Body style={{ fontFamily: fonts.headingHeavy, fontSize: 22, color: color ?? c.text }}>
        {value}
      </Body>
      <Body muted size={12}>
        {label}
      </Body>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <View
        style={{ paddingTop: insets.top + 8, paddingHorizontal: 20, paddingBottom: 12, gap: 12 }}
      >
        <View>
          <Label>{longDate(day)}</Label>
          <Heading size={26}>{REP_AREA} route</Heading>
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {stat(String(totals.stops), 'Stops')}
          {stat(String(totals.empanadas), 'Empanadas')}
          {stat(dollars(totals.toCollectCents), 'To collect', c.highlight)}
        </View>
        <Pressable
          accessibilityRole="link"
          onPress={() => Linking.openURL(mapsUrl(ROUTE_START, stops))}
          style={{
            height: 48,
            borderRadius: radius.md,
            borderWidth: 1.5,
            borderColor: c.accent,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
          }}
        >
          <Icon name="pin" size={18} color={c.accent} strokeWidth={2} />
          <Body weight="bold" style={{ color: c.accent }}>
            Open all stops in Google Maps
          </Body>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20, gap: 10 }}>
        {stops.map((s, i) => {
          const done = !!s.deliveredAt;
          const isNext = s.id === next?.id;
          const due = amountDueCents(s);
          const note = done
            ? `Delivered ${clockTime(s.deliveredAt!)}`
            : isNext
              ? 'Next stop'
              : 'Address in Maps';
          const pill = due
            ? { text: `Collect ${dollars(due)}`, color: c.highlight }
            : {
                text:
                  s.collectedBy && s.collectedBy !== 'tap'
                    ? PAY_METHOD_LABEL[s.collectedBy]
                    : 'Paid',
                color: c.ok,
              };
          return (
            <Pressable
              key={s.id}
              testID={`stop-${s.id}`}
              accessibilityRole="button"
              accessibilityLabel={`Stop ${i + 1}, ${s.storeName}, ${s.qty} empanadas, ${note}, ${pill.text}`}
              disabled={done}
              onPress={() => router.push({ pathname: '/rep/collect', params: { stop: s.id } })}
              style={{
                paddingVertical: 12,
                paddingHorizontal: 14,
                borderRadius: radius.md,
                backgroundColor: c.card,
                borderWidth: 1,
                borderColor: c.line,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
                opacity: done ? 0.55 : 1,
              }}
            >
              <View
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 15,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: isNext ? c.button : c.card2,
                }}
              >
                <Body weight="bold" size={14} style={{ color: isNext ? c.buttonText : c.text }}>
                  {i + 1}
                </Body>
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Body weight="bold">{s.storeName}</Body>
                <Body muted size={12}>
                  {s.qty} empanadas · {note}
                </Body>
              </View>
              <Pill text={pill.text} color={pill.color} />
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}
