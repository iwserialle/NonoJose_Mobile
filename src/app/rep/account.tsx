import { router } from 'expo-router';
import { ScrollView, View } from 'react-native';

import { AccountBasics } from '@/components/account-basics';
import { BackHeader } from '@/components/screen';
import { useTheme } from '@/theme';

/** Rep account: who is signed in, appearance, sign out. Opened from the logo on My stores. */
export default function RepAccount() {
  const { c } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <BackHeader
        title="Account"
        backLabel="Back to my stores"
        onBack={() => (router.canGoBack() ? router.back() : router.replace('/rep'))}
      />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24 }}>
        <AccountBasics />
      </ScrollView>
    </View>
  );
}
