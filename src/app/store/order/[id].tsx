import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { Screen } from '@/components/screen';
import { Body, Button, Card, Heading, Label } from '@/components/ui';
import { STATUS_LABEL } from '@/data/orders';
import { shortDate } from '@/lib/format';
import { formatCents } from '@/lib/order-rules';
import { useOrders } from '@/state/orders';

/** Order detail. The full approved layout comes with the Orders screens next. */
export default function OrderDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { orders } = useOrders();
  const o = orders.find((x) => x.id === id);
  return (
    <Screen>
      <Heading size={28}>{o ? `Order #${o.number}` : 'Order not found'}</Heading>
      {o ? (
        <Card style={{ padding: 16, gap: 6 }}>
          <Label>{STATUS_LABEL[o.status]}</Label>
          <Body weight="bold" size={17}>
            {o.fulfillment === 'pickup' ? 'Pickup' : 'Delivery'} · {shortDate(o.date)}
          </Body>
          <Body muted>Total {formatCents(o.totalCents)}</Body>
          <Body muted size={13}>
            Full order details come in the next update.
          </Body>
        </Card>
      ) : null}
      <View style={{ gap: 10 }}>
        <Button title="Back to home" onPress={() => router.replace('/store')} />
      </View>
    </Screen>
  );
}
