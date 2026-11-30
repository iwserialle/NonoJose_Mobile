import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Screen } from '@/components/screen';
import { Body, Heading, Label } from '@/components/ui';
import { SAMPLE_STORE, STATUS_LABEL, type Order } from '@/data/orders';
import { PRODUCTS } from '@/data/products';
import { shortDate } from '@/lib/format';
import { empanadaCount, formatCents } from '@/lib/order-rules';
import { useCart } from '@/state/cart';
import { useOrders } from '@/state/orders';
import { useTheme } from '@/theme';

const how = (o: Order) => (o.fulfillment === 'pickup' ? 'Pickup' : 'Delivery');

/** Store Orders: upcoming orders on top, past orders with Reorder. */
export default function Orders() {
  const { c, fonts, radius } = useTheme();
  const { upcoming, previous } = useOrders();
  const { replaceAll } = useCart();
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming');

  const reorder = (o: Order) => {
    replaceAll(o.lines);
    router.push('/store/checkout');
  };

  const pastList = (
    <View style={{ gap: 12 }}>
      {previous.map((o) => (
        <Pressable
          key={o.id}
          accessibilityRole="button"
          accessibilityLabel={`Order ${o.number}, ${shortDate(o.date)}`}
          onPress={() => router.push(`/store/order/${o.id}`)}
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
          }}
        >
          <View style={{ flex: 1 }}>
            <Body weight="bold">{shortDate(o.date)}</Body>
            <Body muted size={13} style={{ paddingTop: 2 }}>
              {how(o)} · {empanadaCount(o.lines, PRODUCTS)} empanadas · {formatCents(o.totalCents)}
            </Body>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Reorder order ${o.number}`}
            testID={`reorder-${o.id}`}
            onPress={() => reorder(o)}
            style={{
              height: 44,
              paddingHorizontal: 14,
              borderRadius: 12,
              borderWidth: 1.5,
              borderColor: c.accent,
              justifyContent: 'center',
            }}
          >
            <Body weight="bold" size={14} style={{ color: c.accent }}>
              Reorder
            </Body>
          </Pressable>
        </Pressable>
      ))}
      {previous.length === 0 ? <Body muted>No past orders yet.</Body> : null}
    </View>
  );

  return (
    <Screen>
      <Heading size={28}>Orders</Heading>
      <View
        style={{
          flexDirection: 'row',
          gap: 4,
          padding: 4,
          borderRadius: radius.md,
          backgroundColor: c.card2,
        }}
      >
        {(
          [
            ['upcoming', `Upcoming (${upcoming.length})`],
            ['past', 'Past'],
          ] as const
        ).map(([key, title]) => {
          const on = key === tab;
          return (
            <Pressable
              key={key}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              onPress={() => setTab(key)}
              style={{
                flex: 1,
                height: 44,
                borderRadius: 11,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: on ? c.button : 'transparent',
              }}
            >
              <Body
                size={15}
                style={{
                  color: on ? c.buttonText : c.text,
                  fontFamily: on ? fonts.bold : fonts.semibold,
                }}
              >
                {title}
              </Body>
            </Pressable>
          );
        })}
      </View>

      {tab === 'upcoming' ? (
        <>
          {upcoming.map((o) => (
            <Pressable
              key={o.id}
              accessibilityRole="button"
              accessibilityLabel={`Order ${o.number}, ${shortDate(o.date)}`}
              onPress={() => router.push(`/store/order/${o.id}`)}
              style={{
                padding: 16,
                borderRadius: 18,
                backgroundColor: c.card,
                borderWidth: 1.5,
                borderColor: c.accent,
                gap: 8,
              }}
            >
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <Heading size={21}>{shortDate(o.date)}</Heading>
                <View
                  style={{
                    paddingHorizontal: 10,
                    paddingVertical: 4,
                    borderRadius: 20,
                    backgroundColor: c.chip,
                  }}
                >
                  <Body weight="semibold" size={13} style={{ color: c.chipText }}>
                    {STATUS_LABEL[o.status]}
                  </Body>
                </View>
              </View>
              <Body muted size={14}>
                {how(o)} ·{' '}
                {o.fulfillment === 'delivery' ? `${SAMPLE_STORE.area} route` : 'Parkway Plaza'} ·
                Order #{o.number}
              </Body>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Body>{empanadaCount(o.lines, PRODUCTS)} empanadas</Body>
                <Body weight="bold" style={{ color: c.highlight }}>
                  {formatCents(o.totalCents)} · {o.paid ? 'Paid' : 'Pay later'}
                </Body>
              </View>
            </Pressable>
          ))}
          {upcoming.length === 0 ? <Body muted>No upcoming orders.</Body> : null}
          <Label style={{ paddingTop: 6 }}>Past orders</Label>
          {pastList}
        </>
      ) : (
        pastList
      )}
    </Screen>
  );
}
