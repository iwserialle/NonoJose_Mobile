import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icons';
import { Body, Button, Card, Heading, Label } from '@/components/ui';
import { PICKUP_ADDRESS, type FulfillmentType, type PaymentOption } from '@/data/orders';
import { PRODUCTS } from '@/data/products';
import { sameDay, shortDate, weekdayShort } from '@/lib/format';
import {
  availableDays,
  formatCents,
  meetsMinimum,
  stillNeeded,
  WHOLESALE_RULES,
} from '@/lib/order-rules';
import { useCart } from '@/state/cart';
import { useOrders } from '@/state/orders';
import { useTheme } from '@/theme';

/** Review & pay: items, pickup or delivery, the day, and how to pay. */
export default function Checkout() {
  const { c, fonts, radius } = useTheme();
  const insets = useSafeAreaInsets();
  const { lines, count, subtotal, clear, editingOrderId } = useCart();
  const { place, update, byId, store } = useOrders();
  // Change order starts from the order's own choices.
  const editing = editingOrderId ? byId(editingOrderId) : undefined;
  const [fulfillment, setFulfillment] = useState<FulfillmentType>(editing?.fulfillment ?? 'pickup');
  const [payment, setPayment] = useState<PaymentOption>(editing?.payment ?? 'card');
  const [picked, setPicked] = useState<Date | null>(editing?.date ?? null);
  const [now] = useState(() => new Date());
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');

  const days = useMemo(
    () =>
      availableDays(now, {
        count: 5,
        weekdays: fulfillment === 'delivery' ? store.routeWeekdays : undefined,
      }),
    [fulfillment, now, store.routeWeekdays],
  );
  const day = picked && days.some((d) => sameDay(d, picked)) ? picked : null;
  const ok = meetsMinimum(count) && !!day;
  const sorted = PRODUCTS.map((p) => ({
    p,
    qty: lines.find((l) => l.productId === p.id)?.qty ?? 0,
  })).filter((x) => x.qty > 0);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/store/products'));
  const payLater = fulfillment === 'pickup' ? 'Pay at pickup' : 'Pay on delivery';

  const placeOrder = async () => {
    if (!ok || !day || busy) return;
    const details = { lines, fulfillment, date: day, payment, totalCents: subtotal };
    setBusy(true);
    setProblem('');
    const result = editing ? await update(editing.id, details) : await place(details);
    setBusy(false);
    // The server re-checks every rule; if it says no, keep the cart and explain why.
    if ('error' in result) {
      setProblem(result.error);
      return;
    }
    clear();
    router.replace(`/store/order/${result.order.id}`);
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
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
          accessibilityLabel="Back"
          onPress={back}
          style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
        >
          <Icon name="back" size={22} color={c.text} strokeWidth={2} />
        </Pressable>
        <Heading size={26}>{editing ? `Change order #${editing.number}` : 'Review & pay'}</Heading>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 4, paddingBottom: 16, gap: 14 }}
      >
        <Card style={{ paddingHorizontal: 16, paddingVertical: 14, gap: 6 }}>
          {sorted.length === 0 ? <Body muted>Your order is empty.</Body> : null}
          {sorted.map(({ p, qty }) => (
            <View key={p.id} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Body size={14}>
                {p.nameEs && p.kind === 'empanada' ? `${p.name} · ${p.nameEs}` : p.name}
              </Body>
              <Body size={14}>{qty}</Body>
            </View>
          ))}
          <View style={{ height: 1, backgroundColor: c.line, marginVertical: 4 }} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Body weight="bold" size={16}>
              {count} empanadas
            </Body>
            <Body weight="bold" size={16} style={{ color: c.highlight }} testID="checkout-total">
              {formatCents(subtotal)}
            </Body>
          </View>
          {!meetsMinimum(count) ? (
            <Body size={13} style={{ color: c.bad }}>
              Add {stillNeeded(count)} more empanadas to reach the {WHOLESALE_RULES.minEmpanadas}{' '}
              minimum.
            </Body>
          ) : null}
        </Card>

        <View
          style={{
            flexDirection: 'row',
            gap: 4,
            padding: 4,
            borderRadius: radius.md,
            backgroundColor: c.card2,
          }}
        >
          {(['pickup', 'delivery'] as const).map((f) => {
            const on = f === fulfillment;
            return (
              <Pressable
                key={f}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                testID={`fulfillment-${f}`}
                onPress={() => setFulfillment(f)}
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
                    fontFamily: on ? fonts.bold : fonts.semibold,
                    color: on ? c.buttonText : c.text,
                  }}
                >
                  {f === 'pickup' ? 'Pickup' : 'Delivery'}
                </Body>
              </Pressable>
            );
          })}
        </View>
        <Body muted size={13} style={{ lineHeight: 19 }}>
          {fulfillment === 'pickup'
            ? `${PICKUP_ADDRESS}. Pickups need 48 hours' notice.`
            : store.area
              ? `Delivered on your rep's ${store.area} route day. Orders need 48 hours' notice.`
              : 'Delivery starts once the office sets your delivery area. Pickup is open now.'}
        </Body>

        <Label>Pick a day</Label>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {days.map((d) => {
            const on = !!day && sameDay(d, day);
            return (
              <Pressable
                key={d.toISOString()}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                accessibilityLabel={shortDate(d)}
                testID={`day-${d.getMonth() + 1}-${d.getDate()}`}
                onPress={() => setPicked(d)}
                style={{
                  width: 62,
                  height: 70,
                  borderRadius: radius.md,
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 2,
                  borderWidth: 1.5,
                  borderColor: on ? c.button : c.line,
                  backgroundColor: on ? c.button : c.card,
                }}
              >
                <Body weight="semibold" size={12} style={{ color: on ? c.buttonText : c.text }}>
                  {weekdayShort(d)}
                </Body>
                <Body weight="bold" size={20} style={{ color: on ? c.buttonText : c.text }}>
                  {d.getDate()}
                </Body>
              </Pressable>
            );
          })}
        </View>
        <Body muted size={12}>
          {fulfillment === 'pickup'
            ? 'Days less than 48 hours away are not shown.'
            : 'Only your route days at least 48 hours away are shown.'}
        </Body>

        <Label>How to pay</Label>
        <View style={{ gap: 8 }}>
          {(
            [
              ['card', 'Pay now by card'],
              ...(store.payLaterAllowed ? [['pay_later', payLater]] : []),
            ] as [PaymentOption, string][]
          ).map(([key, title]) => {
            const on = key === payment;
            return (
              <Pressable
                key={key}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                onPress={() => setPayment(key)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                  minHeight: 48,
                  paddingHorizontal: 14,
                  paddingVertical: 12,
                  borderRadius: radius.md,
                  borderWidth: on ? 1.5 : 1,
                  borderColor: on ? c.accent : c.line,
                  backgroundColor: c.card,
                }}
              >
                <View
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: 10,
                    borderWidth: 2,
                    borderColor: on ? c.accent : c.muted,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {on ? (
                    <View
                      style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: c.accent }}
                    />
                  ) : null}
                </View>
                <Body weight="semibold">{title}</Body>
              </Pressable>
            );
          })}
        </View>
        {payment === 'card' ? (
          <Body muted size={12}>
            Card payment is in test mode. No card is charged.
          </Body>
        ) : null}
      </ScrollView>

      <View
        style={{
          paddingHorizontal: 20,
          paddingTop: 12,
          paddingBottom: insets.bottom + 14,
          borderTopWidth: 1,
          borderTopColor: c.line,
          backgroundColor: c.card,
        }}
      >
        {problem ? (
          <Body
            size={14}
            style={{ color: c.bad, paddingBottom: 10 }}
            accessibilityLiveRegion="polite"
            testID="order-problem"
          >
            {problem}
          </Body>
        ) : null}
        <Button
          testID="place-order"
          disabled={!ok || busy}
          title={
            busy
              ? 'Sending…'
              : !meetsMinimum(count)
                ? `Add ${stillNeeded(count)} more to place order`
                : day
                  ? `${editing ? 'Save changes' : 'Place order'} · ${shortDate(day)} · ${formatCents(subtotal)}`
                  : 'Pick a day to place order'
          }
          onPress={placeOrder}
        />
      </View>
    </View>
  );
}
