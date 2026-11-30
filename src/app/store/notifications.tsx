import { router } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { Icon } from '@/components/icons';
import { Body, Heading } from '@/components/ui';
import type { NoticeKind } from '@/data/notifications';
import { useNotices } from '@/state/notices';
import { useTheme } from '@/theme';

const ICON: Record<NoticeKind, string> = {
  confirmed: 'M5 12l5 5 9-10',
  ready: 'M5 12l5 5 9-10',
  reminder: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  delivered:
    'M3 6h11v10H3zM14 10h4l3 3v3h-7M7 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  on_the_way:
    'M3 6h11v10H3zM14 10h4l3 3v3h-7M7 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  payment: 'M3 6h18v12H3zM3 10h18',
};

/** Store notifications. Unread ones have a teal border. */
export default function Notifications() {
  const { c, radius } = useTheme();
  const insets = useSafeAreaInsets();
  const { notices, unread, markAllRead } = useNotices();
  const back = () => (router.canGoBack() ? router.back() : router.replace('/store'));

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <View
        style={{
          paddingTop: insets.top + 8,
          paddingHorizontal: 20,
          paddingBottom: 12,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to home"
          onPress={back}
          style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
        >
          <Icon name="back" size={22} color={c.text} strokeWidth={2} />
        </Pressable>
        <Heading size={26} style={{ flex: 1 }}>
          Notifications
        </Heading>
        {unread ? (
          <Pressable
            accessibilityRole="button"
            onPress={markAllRead}
            style={{ minHeight: 44, justifyContent: 'center' }}
          >
            <Body weight="semibold" size={14} style={{ color: c.accent }}>
              Mark all read
            </Body>
          </Pressable>
        ) : null}
      </View>
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: insets.bottom + 24,
          gap: 10,
        }}
      >
        {notices.map((n) => (
          <Pressable
            key={n.id}
            accessibilityRole={n.orderId ? 'button' : undefined}
            accessibilityLabel={`${n.unread ? 'Unread. ' : ''}${n.title}. ${n.body}`}
            disabled={!n.orderId}
            onPress={() => n.orderId && router.push(`/store/order/${n.orderId}`)}
            style={{
              padding: 14,
              borderRadius: radius.lg,
              backgroundColor: c.card,
              borderWidth: 1,
              borderColor: n.unread ? c.accent : c.line,
              flexDirection: 'row',
              gap: 12,
            }}
          >
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: c.card2,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Svg width={20} height={20} viewBox="0 0 24 24">
                <Path
                  d={ICON[n.kind]}
                  fill="none"
                  stroke={c.accent}
                  strokeWidth={1.8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </Svg>
            </View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                <Body weight="bold">{n.title}</Body>
                <Body muted size={12}>
                  {n.when}
                </Body>
              </View>
              <Body muted size={13} style={{ lineHeight: 19, paddingTop: 3 }}>
                {n.body}
              </Body>
            </View>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}
