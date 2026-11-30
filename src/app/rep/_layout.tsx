import { Stack } from 'expo-router';

import { RoleGate } from '@/components/role-gate';
import { RepProvider } from '@/state/rep';
import { useTheme } from '@/theme';

/** Sales Rep login: the four tabs, plus full-screen pages (sign-up, presenting, account). */
export default function RepLayout() {
  const { c } = useTheme();
  return (
    <RoleGate role="rep">
      <RepProvider>
        <Stack
          screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.background } }}
        >
          <Stack.Screen name="present" options={{ animation: 'fade' }} />
        </Stack>
      </RepProvider>
    </RoleGate>
  );
}
