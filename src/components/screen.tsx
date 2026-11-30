import type { ReactNode } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icons';
import { Body, Card, Heading, Label } from '@/components/ui';
import { useTheme } from '@/theme';

/** A scrolling page with safe-area padding and the mockups' 20 pt side margins. */
export function Screen({ children, scroll = true }: { children: ReactNode; scroll?: boolean }) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const pad = { paddingTop: insets.top + 12, paddingHorizontal: 20, paddingBottom: 24, gap: 16 };
  if (!scroll)
    return <View style={[{ flex: 1, backgroundColor: c.background }, pad]}>{children}</View>;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: c.background }} contentContainerStyle={pad}>
      {children}
    </ScrollView>
  );
}

/** Stand-in for a screen that a later step of the build fills in. */
export function ComingNext({ title, what }: { title: string; what: string }) {
  return (
    <Screen>
      <Heading size={28}>{title}</Heading>
      <Card style={{ padding: 16, gap: 8 }}>
        <Label>Coming in the next update</Label>
        <Body muted>{what}</Body>
      </Card>
    </Screen>
  );
}

/** Back arrow, Playfair title and a muted line under it (full-screen pages). */
export function BackHeader({
  title,
  sub,
  backLabel = 'Back',
  onBack,
}: {
  title: string;
  sub?: string;
  backLabel?: string;
  onBack: () => void;
}) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{
        paddingTop: insets.top + 8,
        paddingHorizontal: 20,
        paddingBottom: 10,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={backLabel}
        onPress={onBack}
        style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
      >
        <Icon name="back" size={22} color={c.text} strokeWidth={2} />
      </Pressable>
      <View style={{ flex: 1 }}>
        <Heading size={24}>{title}</Heading>
        {sub ? (
          <Body muted size={13}>
            {sub}
          </Body>
        ) : null}
      </View>
    </View>
  );
}

/** The card-colored strip at the bottom of a page that holds its main button. */
export function BottomBar({ children }: { children: ReactNode }) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{
        paddingHorizontal: 20,
        paddingTop: 12,
        paddingBottom: insets.bottom + 14,
        borderTopWidth: 1,
        borderTopColor: c.line,
        backgroundColor: c.card,
        gap: 8,
      }}
    >
      {children}
    </View>
  );
}
