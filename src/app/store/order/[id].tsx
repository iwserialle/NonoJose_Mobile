import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { Icon } from '@/components/icons';
import { Body, Button, Card, Heading, Label } from '@/components/ui';
import { SAMPLE_STORE, type Order, type OrderStatus } from '@/data/orders';
import { PRODUCTS } from '@/data/products';
import { clockTime, shortDate } from '@/lib/format';
import { canChange, empanadaCount, formatCents, orderDeadline } from '@/lib/order-rules';
import { useCart } from '@/state/cart';
import { useOrders } from '@/state/orders';
import { useTheme } from '@/theme';

/** The four steps shown at the top, and which statuses count as reaching each. */
function steps(o: Order): { label: string; done: boolean }[] {
  const order: OrderStatus[] = ['placed', 'confirmed', 'ready', 'completed'];
  const reached = (s: OrderStatus) => {
    if (o.status === 'canceled') return s === 'placed';
    const at = o.status === 'out_for_delivery' ? 2 : order.indexOf(o.status);
    return order.indexOf(s) <= at;
  };
  return o.fulfillment === 'delivery'
    ? [
        { label: 'Placed', done: reached('placed') },
        { label: 'Confirmed', done: reached('confirmed') },
        { label: 'On the way', done: reached('ready') },
        { label: 'Delivered', done: reached('completed') },
      ]
    : [
        { label: 'Placed', done: reached('placed') },
        { label: 'Confirmed', done: reached('confirmed') },
        { label: 'Ready', done: reached('ready') },
        { label: 'Picked up', done: reached('completed') },
      ];
}

/** Store order detail: progress, pickup/delivery, items, payment, Change order. */
export default function OrderDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { c, radius } = useTheme();
  const insets = useSafeAreaInsets();
  const { byId } = useOrders();
  const { startEditing, replaceAll } = useCart();
  const [showReceipt, setShowReceipt] = useState(false);
  const [now] = useState(() => new Date());
  const o = byId(String(id));
  const back = () => (router.canGoBack() ? router.back() : router.replace('/store/orders'));

  const header = (
    <View
      style={{
        paddingTop: insets.top + 8,
        paddingHorizontal: 20,
        paddingBottom: 8,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back to orders"
        onPress={back}
        style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
      >
        <Icon name="back" size={22} color={c.text} strokeWidth={2} />
      </Pressable>
      <View>
        <Heading size={24}>{o ? `Order #${o.number}` : 'Order not found'}</Heading>
        {o ? (
          <Body muted size={13}>
            Placed {shortDate(o.placedAt)}
          </Body>
        ) : null}
      </View>
    </View>
  );

  if (!o) return <View style={{ flex: 1, backgroundColor: c.background }}>{header}</View>;

  const changeable = !['completed', 'canceled'].includes(o.status) && canChange(o.date, now);
  const deadline = orderDeadline(o.date);
  const items = PRODUCTS.map((p) => ({
    p,
    qty: o.lines.find((l) => l.productId === p.id)?.qty ?? 0,
  })).filter((x) => x.qty > 0);
  const paidLine = o.paid
    ? `Paid by card on ${shortDate(o.placedAt).split(', ')[1]}`
    : o.fulfillment === 'pickup'
      ? 'To pay at pickup'
      : 'To pay on delivery';

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      {header}
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 6, paddingBottom: 16, gap: 14 }}
      >
        <Card style={{ paddingVertical: 14, paddingHorizontal: 16, flexDirection: 'row', gap: 6 }}>
          {steps(o).map((s) => (
            <View key={s.label} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
              <View
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: 13,
                  borderWidth: 2,
                  borderColor: s.done ? c.accent : c.line,
                  backgroundColor: s.done ? c.accent : 'transparent',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {s.done ? (
                  <Svg width={14} height={14} viewBox="0 0 24 24">
                    <Path
                      d="M5 12l5 5 9-10"
                      fill="none"
                      stroke={c.background}
                      strokeWidth={3}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </Svg>
                ) : null}
              </View>
              <Body
                weight="semibold"
                size={11}
                style={{ textAlign: 'center', color: s.done ? c.text : c.muted }}
              >
                {s.label}
              </Body>
            </View>
          ))}
        </Card>

        <View
          style={{
            padding: 14,
            paddingHorizontal: 16,
            borderRadius: radius.lg,
            backgroundColor: c.card2,
            flexDirection: 'row',
            gap: 12,
          }}
        >
          <Icon name={o.fulfillment === 'delivery' ? 'truck' : 'store'} size={22} color={c.text} />
          <View style={{ flex: 1, gap: 2 }}>
            <Body weight="bold" size={14}>
              {o.fulfillment === 'delivery' ? 'Delivery' : 'Pickup'} {shortDate(o.date)}
            </Body>
            <Body size={14} style={{ lineHeight: 20 }}>
              {o.fulfillment === 'delivery'
                ? `${SAMPLE_STORE.area} route, with your rep. You'll get a notification when it's on the way.`
                : "Parkway Plaza food court, 415 Fletcher Pkwy, El Cajon. We'll let you know when it's ready."}
            </Body>
          </View>
        </View>

        <Card style={{ paddingVertical: 14, paddingHorizontal: 16, gap: 8 }}>
          <Label style={{ fontSize: 11 }}>Items</Label>
          {items.map(({ p, qty }) => (
            <View key={p.id} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Body size={14}>
                {p.nameEs && p.kind === 'empanada' ? `${p.name} · ${p.nameEs}` : p.name}
              </Body>
              <Body size={14}>{qty}</Body>
            </View>
          ))}
          <View style={{ height: 1, backgroundColor: c.line }} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Body weight="bold" size={16}>
              {empanadaCount(o.lines, PRODUCTS)} empanadas
            </Body>
            <Body weight="bold" size={16} style={{ color: c.highlight }}>
              {formatCents(o.totalCents)}
            </Body>
          </View>
          <Body muted size={13}>
            {paidLine}
          </Body>
        </Card>

        {showReceipt ? (
          <Card tone="card2" style={{ padding: 14, gap: 4 }}>
            <Label style={{ fontSize: 11 }}>Receipt</Label>
            <Body size={13} muted>
              Emailed receipts come with real card payments. This sample order was not charged.
            </Body>
          </Card>
        ) : null}

        {o.status === 'completed' || o.status === 'canceled' ? null : (
          <Body muted size={13} style={{ lineHeight: 19 }}>
            {changeable
              ? `You can change this order until ${shortDate(deadline)} at ${clockTime(deadline)} (48 hours before ${o.fulfillment}).`
              : `Changes closed ${shortDate(deadline)} at ${clockTime(deadline)}. Call your rep if something is wrong.`}
          </Body>
        )}
      </ScrollView>

      <View
        style={{
          flexDirection: 'row',
          gap: 10,
          paddingHorizontal: 20,
          paddingTop: 12,
          paddingBottom: insets.bottom + 14,
          borderTopWidth: 1,
          borderTopColor: c.line,
          backgroundColor: c.card,
        }}
      >
        {changeable ? (
          <Button
            testID="change-order"
            title="Change order"
            style={{ flex: 1 }}
            onPress={() => {
              startEditing(o.id, o.lines);
              router.push('/store/products');
            }}
          />
        ) : (
          <Button
            title="Order again"
            style={{ flex: 1 }}
            onPress={() => {
              replaceAll(o.lines);
              router.push('/store/checkout');
            }}
          />
        )}
        <Button
          title="Receipt"
          variant="outline"
          style={{ flex: 1 }}
          onPress={() => setShowReceipt((v) => !v)}
        />
      </View>
    </View>
  );
}
