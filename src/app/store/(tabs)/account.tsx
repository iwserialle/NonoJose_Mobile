import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { signOutAndLeave, ThemeSwitch } from '@/components/account-basics';
import { Screen } from '@/components/screen';
import { Body, Card, Heading } from '@/components/ui';
import { useOrders } from '@/state/orders';
import { useSession } from '@/state/session';
import { useTheme } from '@/theme';

type Row = { key: string; label: string; sub: string; more: string; go?: () => void };

/** Store My Account: business card, settings rows, appearance, sign out. */
export default function StoreAccount() {
  const { c, radius } = useTheme();
  const { user, signOut } = useSession();
  const { store } = useOrders();
  const [open, setOpen] = useState<string | null>(null);
  const [askDelete, setAskDelete] = useState(false);

  const rows: Row[] = [
    {
      key: 'pay',
      label: 'How you pay',
      sub: store.payLaterAllowed ? 'Card · or pay on delivery' : 'Card',
      more: 'Saved cards and payment choices arrive with real payments.',
    },
    {
      key: 'docs',
      label: 'Agreements and documents',
      sub: "Signed agreements · seller's permit on file",
      more: 'Your signed agreements and documents will be listed here once accounts are live.',
    },
    {
      key: 'notes',
      label: 'Notifications',
      sub: 'Order updates, delivery day, reminders',
      more: '',
      go: () => router.push('/store/notifications'),
    },
    {
      key: 'help',
      label: 'Help and contact',
      sub: 'Call or text your rep, or Nono José',
      more: `Your rep: ${store.repName}. Phone numbers come with real accounts.`,
    },
  ];

  const chip = (text: string) => (
    <View
      key={text}
      style={{
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 20,
        backgroundColor: c.chip,
      }}
    >
      <Body weight="semibold" size={12} style={{ color: c.chipText }}>
        {text}
      </Body>
    </View>
  );

  return (
    <Screen>
      <Heading size={28}>My account</Heading>
      <Card style={{ padding: 16, gap: 10, borderRadius: 18 }}>
        <Heading size={20}>{user?.storeName}</Heading>
        <Body muted size={13} style={{ lineHeight: 19 }}>
          {store.address}
        </Body>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {store.area ? chip(`${store.area} area · ${store.routeDayName}`) : null}
          {chip(`Rep: ${store.repName}`)}
        </View>
      </Card>

      <Card style={{ borderRadius: 18, overflow: 'hidden' }}>
        {rows.map((r, i) => (
          <View key={r.key} style={{ borderTopWidth: i ? 1 : 0, borderTopColor: c.line }}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={r.go ? undefined : { expanded: open === r.key }}
              onPress={() => (r.go ? r.go() : setOpen(open === r.key ? null : r.key))}
              style={{
                minHeight: 56,
                paddingHorizontal: 16,
                paddingVertical: 8,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <View style={{ flex: 1 }}>
                <Body weight="semibold">{r.label}</Body>
                <Body muted size={12}>
                  {r.sub}
                </Body>
              </View>
              <Svg width={18} height={18} viewBox="0 0 24 24">
                <Path
                  d={open === r.key ? 'M5 9l7 7 7-7' : 'M9 5l7 7-7 7'}
                  fill="none"
                  stroke={c.text}
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </Svg>
            </Pressable>
            {open === r.key ? (
              <Body muted size={13} style={{ paddingHorizontal: 16, paddingBottom: 12 }}>
                {r.more}
              </Body>
            ) : null}
          </View>
        ))}
      </Card>

      <ThemeSwitch />

      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Pressable
          accessibilityRole="button"
          onPress={() => signOutAndLeave(signOut)}
          style={{ minHeight: 44, justifyContent: 'center' }}
        >
          <Body weight="bold" style={{ color: c.accent }}>
            Sign out
          </Body>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => setAskDelete((v) => !v)}
          style={{ minHeight: 44, justifyContent: 'center' }}
        >
          <Body muted size={13} style={{ textDecorationLine: 'underline' }}>
            Delete account
          </Body>
        </Pressable>
      </View>
      {askDelete ? (
        <Card tone="card2" style={{ padding: 14, borderRadius: radius.md }}>
          <Body size={13} style={{ lineHeight: 19 }}>
            Deleting your account closes ordering for your store and removes your documents. This
            will ask you to confirm once accounts are live.
          </Body>
        </Card>
      ) : null}
    </Screen>
  );
}
