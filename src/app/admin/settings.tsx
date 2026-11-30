import { AccountBasics } from '@/components/account-basics';
import { Screen } from '@/components/screen';
import { Body, Card, Heading, Label } from '@/components/ui';

export default function AdminSettings() {
  return (
    <Screen>
      <Heading size={28}>Products, prices and delivery areas</Heading>
      <Card style={{ padding: 16, gap: 8 }}>
        <Label>Coming in the next update</Label>
        <Body muted>Prices, the 100 minimum, lead time, delivery areas and route days.</Body>
      </Card>
      <AccountBasics />
    </Screen>
  );
}
