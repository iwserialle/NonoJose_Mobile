import { router } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icons';
import { Body, Heading, Logo, Pill } from '@/components/ui';
import {
  countByStatus,
  daysAgo,
  storeStatus,
  STORE_STATUS_LABEL,
  type StoreStatus,
} from '@/lib/rep-rules';
import { useRep } from '@/state/rep';
import { useTheme } from '@/theme';

/** Rep My stores: counts by status, each store's last order and app login, Sign up a store. */
export default function RepStores() {
  const { c, fonts, radius } = useTheme();
  const insets = useSafeAreaInsets();
  const { stores } = useRep();
  const counts = countByStatus(stores.map((s) => s.lastOrderDays));
  const tone: Record<StoreStatus, string> = { active: c.ok, at_risk: c.warn, inactive: c.bad };

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <View
        style={{
          paddingTop: insets.top + 8,
          paddingHorizontal: 20,
          paddingBottom: 12,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Account and settings"
          testID="rep-account"
          onPress={() => router.push('/rep/account')}
        >
          <Logo size={44} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Heading size={24}>My stores</Heading>
          <Body muted size={12}>
            Sample data
          </Body>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/rep/present')}
          style={{
            height: 44,
            paddingHorizontal: 14,
            borderRadius: radius.sm,
            borderWidth: 1.5,
            borderColor: c.accent,
            justifyContent: 'center',
          }}
        >
          <Body weight="bold" size={14} style={{ color: c.accent }}>
            Present deck
          </Body>
        </Pressable>
      </View>

      <View style={{ paddingHorizontal: 20, flexDirection: 'row', gap: 8 }}>
        {(['active', 'at_risk', 'inactive'] as const).map((k) => (
          <View
            key={k}
            accessibilityLabel={`${counts[k]} ${STORE_STATUS_LABEL[k]}`}
            style={{
              flex: 1,
              padding: 12,
              borderRadius: radius.md,
              backgroundColor: c.card,
              borderWidth: 1,
              borderColor: c.line,
            }}
          >
            <Body style={{ fontFamily: fonts.headingHeavy, fontSize: 28, color: tone[k] }}>
              {counts[k]}
            </Body>
            <Body muted size={12}>
              {STORE_STATUS_LABEL[k]}
            </Body>
          </View>
        ))}
      </View>

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 14,
          paddingBottom: 96,
          gap: 10,
        }}
      >
        {stores.map((s) => {
          const st = storeStatus(s.lastOrderDays);
          return (
            <View
              key={s.id}
              style={{
                paddingVertical: 12,
                paddingHorizontal: 14,
                borderRadius: radius.md,
                backgroundColor: c.card,
                borderWidth: 1,
                borderColor: c.line,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <View style={{ flex: 1, minWidth: 0 }}>
                <Body weight="bold">{s.name}</Body>
                <Body muted size={12} style={{ paddingTop: 3 }}>
                  {s.city} ·{' '}
                  {s.lastOrderDays === null
                    ? 'No orders yet'
                    : `Last order ${daysAgo(s.lastOrderDays)}`}
                </Body>
                <Body muted size={12}>
                  {s.lastOrderDays === null
                    ? `App invite sent to ${s.ownerEmail}`
                    : `Last app login ${s.lastLogin}`}
                </Body>
              </View>
              <Pill
                text={s.lastOrderDays === null ? 'New' : STORE_STATUS_LABEL[st]}
                color={tone[st]}
              />
            </View>
          );
        })}
      </ScrollView>

      <Pressable
        accessibilityRole="button"
        testID="sign-up-store"
        onPress={() => router.push('/rep/signup')}
        style={{
          position: 'absolute',
          right: 20,
          bottom: 20,
          height: 52,
          paddingHorizontal: 20,
          borderRadius: 26,
          backgroundColor: c.button,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
          shadowColor: '#000',
          shadowOpacity: 0.25,
          shadowRadius: 10,
          shadowOffset: { width: 0, height: 8 },
          elevation: 6,
        }}
      >
        <Icon name="plus" size={18} color={c.buttonText} strokeWidth={2.4} />
        <Body weight="bold" style={{ color: c.buttonText }}>
          Sign up a store
        </Body>
      </Pressable>
    </View>
  );
}
