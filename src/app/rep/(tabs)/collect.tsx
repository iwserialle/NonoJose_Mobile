import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { BackHeader, BottomBar } from '@/components/screen';
import { Body, Button, Card, Label } from '@/components/ui';
import { formatCents } from '@/lib/order-rules';
import { amountDueCents, nextStop, type PayMethod } from '@/lib/rep-rules';
import { useRep } from '@/state/rep';
import { useTheme } from '@/theme';

const METHODS: { key: PayMethod; label: string; sub: string }[] = [
  { key: 'tap', label: 'Tap to Pay', sub: 'Card on your phone' },
  { key: 'cash', label: 'Cash', sub: 'Record the amount' },
  { key: 'check', label: 'Check', sub: 'Photo of the check' },
  { key: 'invoice', label: 'Send invoice', sub: 'Due on receipt' },
];

/** Rep Collect payment at a stop (or mark a prepaid stop delivered). */
export default function Collect() {
  const { c, fonts, radius } = useTheme();
  const { stop: stopId } = useLocalSearchParams<{ stop?: string }>();
  const { stops, completeStop } = useRep();
  const [method, setMethod] = useState<PayMethod>('tap');

  const asked = stops.find((s) => s.id === stopId && !s.deliveredAt);
  const stop = asked ?? nextStop(stops);
  const toRoute = () => router.navigate('/rep/route');

  if (!stop) {
    return (
      <View style={{ flex: 1, backgroundColor: c.background }}>
        <BackHeader
          title="Collect payment"
          sub="Route done"
          backLabel="Back to route"
          onBack={toRoute}
        />
        <View style={{ paddingHorizontal: 20 }}>
          <Card style={{ padding: 16 }}>
            <Body>Every stop on this route is delivered. Nice work.</Body>
          </Card>
        </View>
      </View>
    );
  }

  const n = stops.indexOf(stop) + 1;
  const due = amountDueCents(stop);
  const amount = formatCents(due);
  const cta = !due
    ? 'Mark delivered'
    : {
        tap: `Charge ${amount} with Tap to Pay`,
        cash: `Record ${amount} in cash`,
        check: `Record check for ${amount}`,
        invoice: `Send invoice for ${amount}`,
      }[method];

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <BackHeader
        title={due ? 'Collect payment' : 'Deliver order'}
        sub={`Stop ${n} · ${stop.storeName}`}
        backLabel="Back to route"
        onBack={toRoute}
      />
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16, gap: 14 }}
      >
        <Card style={{ padding: 20, alignItems: 'center', gap: 4, borderRadius: 18 }}>
          <Label color={c.muted} style={{ fontSize: 11 }}>
            {due ? 'Amount due' : 'Paid by card'}
          </Label>
          <Body style={{ fontFamily: fonts.headingHeavy, fontSize: 46, color: c.highlight }}>
            {due ? amount : formatCents(stop.qty * 200)}
          </Body>
          <Body muted size={14}>
            Order #{stop.orderNumber} · {stop.qty} empanadas
          </Body>
        </Card>

        {due ? (
          <>
            <Label>How is the store paying?</Label>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
              {METHODS.map((m) => {
                const on = m.key === method;
                return (
                  <Pressable
                    key={m.key}
                    testID={`method-${m.key}`}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: on }}
                    onPress={() => setMethod(m.key)}
                    style={{
                      flexBasis: '47%',
                      flexGrow: 1,
                      minHeight: 76,
                      padding: 10,
                      borderRadius: radius.md,
                      borderWidth: 1.5,
                      borderColor: on ? c.accent : c.line,
                      backgroundColor: c.card,
                      justifyContent: 'center',
                      gap: 4,
                    }}
                  >
                    <Body weight="bold">{m.label}</Body>
                    <Body muted size={12}>
                      {m.sub}
                    </Body>
                  </Pressable>
                );
              })}
            </View>
          </>
        ) : null}

        <Card tone="card2" style={{ padding: 14, borderRadius: radius.md }}>
          <Body size={13} style={{ lineHeight: 19 }}>
            {due
              ? 'After payment, the store signs for the delivery on your phone. Cash and checks are recorded and handed in at Parkway Plaza.'
              : 'This order was paid by card when it was placed. Hand it over and mark it delivered.'}
          </Body>
        </Card>
        <Body muted size={12}>
          Sample data: nothing is charged and no invoice is sent until real payments are connected.
        </Body>
      </ScrollView>
      <BottomBar>
        <Button
          testID="collect-confirm"
          title={cta}
          onPress={() => {
            completeStop(stop.id, due ? method : undefined);
            toRoute();
          }}
        />
      </BottomBar>
    </View>
  );
}
