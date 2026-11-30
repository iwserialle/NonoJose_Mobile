import { View } from 'react-native';

import { AccountBasics } from '@/components/account-basics';
import { AdminPage } from '@/components/admin';

/** Admin account: who is signed in, appearance, sign out. */
export default function AdminAccount() {
  return (
    <AdminPage title="Account">
      <View style={{ maxWidth: 480, width: '100%' }}>
        <AccountBasics />
      </View>
    </AdminPage>
  );
}
