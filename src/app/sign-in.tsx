import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Body, Button, Card, Heading, Label } from '@/components/ui';
import { ROLE_HOME, useSession, type Role } from '@/state/session';
import { LOGO_BLACK } from '@/theme/colors';
import { looksLikeEmail } from '@/lib/auth-messages';
import { BACKEND_ON } from '@/lib/supabase';
import { SHOW_TEST_LOGINS } from '@/lib/variant';
import { useTheme } from '@/theme';

const logo = require('../../assets/images/logo.jpg');

const TEST_LOGINS: { role: Role; title: string }[] = [
  { role: 'store', title: 'Store' },
  { role: 'rep', title: 'Sales Rep' },
  { role: 'admin', title: 'Admin' },
];

export default function SignIn() {
  const { c, fonts, radius } = useTheme();
  const insets = useSafeAreaInsets();
  const { signInAs, signInWithEmail, resetPassword } = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  const enter = (role: Role) => {
    signInAs(role);
    router.replace(ROLE_HOME[role]);
  };

  const submit = async () => {
    if (!BACKEND_ON) {
      setNote('Real sign-in isn’t switched on in this version yet. Use a test login below.');
      return;
    }
    if (!looksLikeEmail(email) || !password) {
      setNote('Enter the email from your invite and your password.');
      return;
    }
    setBusy(true);
    setNote('');
    const result = await signInWithEmail(email, password);
    setBusy(false);
    if ('error' in result) setNote(result.error);
    else router.replace(ROLE_HOME[result.user.role]);
  };

  const forgot = async () => {
    if (!BACKEND_ON) {
      setNote('Password reset isn’t switched on in this version yet.');
      return;
    }
    if (!looksLikeEmail(email)) {
      setNote('Type your email above, then tap “Forgot password?” again.');
      return;
    }
    const error = await resetPassword(email);
    setNote(error ?? `If ${email.trim()} has an account, a reset link is on its way.`);
  };

  const input = {
    height: 50,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.card,
    color: c.text,
    paddingHorizontal: 14,
    fontSize: 16,
    fontFamily: fonts.body,
  };
  const fieldLabel = { fontFamily: fonts.semibold, fontSize: 13, color: c.muted };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: c.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <View
          style={{
            backgroundColor: LOGO_BLACK,
            alignItems: 'center',
            gap: 14,
            paddingTop: insets.top + 26,
            paddingBottom: 28,
          }}
        >
          <Image
            source={logo}
            accessibilityLabel="Nono José logo"
            contentFit="contain"
            style={{ width: 190, height: 179 }}
          />
          <Label color="#E2BE6E">Wholesale ordering</Label>
        </View>

        <View
          style={{
            flex: 1,
            paddingHorizontal: 24,
            paddingTop: 28,
            gap: 16,
            maxWidth: 480,
            width: '100%',
            alignSelf: 'center',
          }}
        >
          <Heading size={26}>Sign in</Heading>
          <View style={{ gap: 6 }}>
            <Text style={fieldLabel}>Email</Text>
            <TextInput
              accessibilityLabel="Email"
              value={email}
              onChangeText={setEmail}
              placeholder="you@yourstore.com"
              placeholderTextColor={c.muted}
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              style={input}
            />
          </View>
          <View style={{ gap: 6 }}>
            <Text style={fieldLabel}>Password</Text>
            <TextInput
              accessibilityLabel="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoComplete="password"
              style={input}
            />
          </View>
          <Button
            testID="sign-in"
            title={busy ? 'Signing in…' : 'Sign in'}
            disabled={busy}
            onPress={submit}
          />
          <Button
            variant="outline"
            title="Forgot password?"
            onPress={forgot}
            style={{ borderWidth: 0, minHeight: 44, alignSelf: 'center' }}
          />
          {note ? (
            <Body muted size={14} style={{ textAlign: 'center' }} accessibilityLiveRegion="polite">
              {note}
            </Body>
          ) : null}

          {/* Sample logins for testing on sample data. Never shown in the production app. */}
          {SHOW_TEST_LOGINS ? (
            <Card tone="card2" style={{ padding: 14, gap: 10 }}>
              <Label>Test logins (sample data)</Label>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {TEST_LOGINS.map((t) => (
                  <Button
                    key={t.role}
                    testID={`test-login-${t.role}`}
                    title={t.title}
                    variant="outline"
                    onPress={() => enter(t.role)}
                    style={{ flex: 1, minHeight: 44, paddingHorizontal: 6 }}
                  />
                ))}
              </View>
            </Card>
          ) : null}
        </View>

        <Body
          muted
          size={13}
          style={{
            textAlign: 'center',
            lineHeight: 19,
            paddingHorizontal: 24,
            paddingTop: 16,
            paddingBottom: insets.bottom + 24,
          }}
        >
          New store? Your Nono José sales rep sets up your account and sends your invite.
        </Body>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
