import { AccountBasics } from '@/components/account-basics';
import { Screen } from '@/components/screen';
import { Heading } from '@/components/ui';

export default function StoreAccount() {
  return (
    <Screen>
      <Heading size={28}>My account</Heading>
      <AccountBasics />
    </Screen>
  );
}
