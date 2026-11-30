import { Tabs } from 'expo-router';

import { RepTabBar } from '@/components/rep-tab-bar';
import { useTheme } from '@/theme';

export default function RepTabsLayout() {
  const { c } = useTheme();
  return (
    <Tabs
      tabBar={(props) => <RepTabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: c.background } }}
    >
      <Tabs.Screen name="index" options={{ title: 'Stores' }} />
      <Tabs.Screen name="route" options={{ title: 'Route' }} />
      <Tabs.Screen name="collect" options={{ title: 'Collect' }} />
      <Tabs.Screen name="deck" options={{ title: 'Deck' }} />
    </Tabs>
  );
}
