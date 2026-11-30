import type { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/theme';

type BottomTabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

/** The Sales Rep tab bar from the mockups: words only, a short bar over the open tab. */
export function RepTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const { c, fonts } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View
      accessibilityRole="tablist"
      style={{
        flexDirection: 'row',
        justifyContent: 'space-around',
        paddingTop: 10,
        paddingHorizontal: 8,
        paddingBottom: Platform.OS === 'web' ? 12 : Math.max(insets.bottom, 12),
        borderTopWidth: 1,
        borderTopColor: c.line,
        backgroundColor: c.card,
      }}
    >
      {state.routes.map((route, i) => {
        const focused = state.index === i;
        const title = descriptors[route.key].options.title ?? route.name;
        const color = focused ? c.accent : c.muted;
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={title}
            onPress={() => {
              const e = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });
              if (!focused && !e.defaultPrevented) navigation.navigate(route.name, route.params);
            }}
            style={{ minWidth: 64, minHeight: 44, alignItems: 'center', justifyContent: 'center' }}
          >
            <View
              style={{
                width: 24,
                height: 3,
                borderRadius: 2,
                marginBottom: 8,
                backgroundColor: focused ? c.accent : 'transparent',
              }}
            />
            <Text style={{ fontFamily: fonts.semibold, fontSize: 12, color }}>{title}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
