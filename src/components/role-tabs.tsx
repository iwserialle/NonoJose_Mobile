import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import { Platform } from 'react-native';

import { Icon, type IconName } from '@/components/icons';
import { RoleGate } from '@/components/role-gate';
import type { Role } from '@/state/session';
import { useTheme } from '@/theme';

export type TabSpec = { name: string; title: string; icon: IconName; hidden?: boolean };

/** The bottom tab bar from the mockups: card color, hairline top, teal when active. */
/** Pass `gate={false}` when a parent layout already checks the login. */
export function RoleTabs({
  role,
  tabs,
  gate = true,
}: {
  role: Role;
  tabs: TabSpec[];
  gate?: boolean;
}) {
  const { c, fonts } = useTheme();
  const screenOptions: ComponentProps<typeof Tabs>['screenOptions'] = {
    headerShown: false,
    sceneStyle: { backgroundColor: c.background },
    tabBarActiveTintColor: c.accent,
    tabBarInactiveTintColor: c.muted,
    tabBarStyle: {
      backgroundColor: c.card,
      borderTopColor: c.line,
      borderTopWidth: 1,
      // The browser has no home-indicator inset, so give the labels room there.
      ...(Platform.OS === 'web' ? { height: 64, paddingTop: 6, paddingBottom: 8 } : null),
    },
    tabBarLabelStyle: { fontFamily: fonts.semibold, fontSize: 11 },
  };
  const tabsEl = (
    <Tabs screenOptions={screenOptions}>
      {tabs.map((t) => (
        <Tabs.Screen
          key={t.name}
          name={t.name}
          options={{
            title: t.title,
            href: t.hidden ? null : undefined,
            tabBarIcon: ({ color }) => <Icon name={t.icon} color={String(color)} />,
          }}
        />
      ))}
    </Tabs>
  );
  return gate ? <RoleGate role={role}>{tabsEl}</RoleGate> : tabsEl;
}
