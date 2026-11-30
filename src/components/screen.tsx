import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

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
