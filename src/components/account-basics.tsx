import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { Body, Button, Card, Label } from '@/components/ui';
import { useSession } from '@/state/session';
import { setScheme, useSchemePref, useTheme, type SchemePref } from '@/theme';

/** Dark / Light / Phone setting switch, shown on each login's account screen. */
export function ThemeSwitch() {
  const { c, fonts, radius } = useTheme();
  const pref = useSchemePref();
  const options: { key: SchemePref; title: string }[] = [
    { key: 'dark', title: 'Dark' },
    { key: 'light', title: 'Light' },
    { key: 'system', title: 'Phone setting' },
  ];
  return (
    <View style={{ gap: 8 }}>
      <Label>Appearance</Label>
      <View
        style={{
          flexDirection: 'row',
          gap: 4,
          padding: 4,
          borderRadius: radius.md,
          backgroundColor: c.card2,
        }}
      >
        {options.map((o) => {
          const on = o.key === pref;
          return (
            <Pressable
              key={o.key}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              onPress={() => setScheme(o.key)}
              style={{
                flex: 1,
                height: 44,
                borderRadius: 11,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: on ? c.button : 'transparent',
              }}
            >
              <Body
                size={14}
                style={{ color: on ? c.buttonText : c.text, fontFamily: fonts.semibold }}
              >
                {o.title}
              </Body>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export function signOutAndLeave(signOut: () => void) {
  signOut();
  router.replace('/sign-in');
}

/** Who is signed in, the theme switch, and Sign out (Sales Rep and Admin). */
export function AccountBasics() {
  const { user, signOut } = useSession();
  return (
    <View style={{ gap: 16 }}>
      <Card style={{ padding: 16, gap: 4 }}>
        <Body weight="bold" size={17}>
          {user?.storeName ?? user?.name}
        </Body>
        <Body muted size={14}>
          {user?.email}
        </Body>
      </Card>
      <ThemeSwitch />
      <Button variant="outline" title="Sign out" onPress={() => signOutAndLeave(signOut)} />
    </View>
  );
}
