import { AccountBasics } from '@/components/account-basics';
import { Screen } from '@/components/screen';
import { Heading } from '@/components/ui';

export default function RepAccount() {
  return (
    <Screen>
      <Heading size={28}>Account</Heading>
      <AccountBasics />
    </Screen>
  );
}
