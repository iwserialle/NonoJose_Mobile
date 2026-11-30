import { Image } from 'expo-image';
import type { ReactNode } from 'react';
import {
  Pressable,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type StyleProp,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import { LOGO_BLACK } from '@/theme/colors';
import { TAP, useTheme } from '@/theme';

const logo = require('../../assets/images/logo.jpg');

/** The official Nono José logo, always on black. Never redrawn or recolored. */
export function Logo({ size = 48, radius = 12 }: { size?: number; radius?: number }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        backgroundColor: LOGO_BLACK,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      <Image
        source={logo}
        accessibilityLabel="Nono José logo"
        contentFit="contain"
        style={{ width: size * 0.96, height: size * 0.9 }}
      />
    </View>
  );
}

type TProps = TextProps & { style?: StyleProp<TextStyle>; children?: ReactNode };

/** Playfair Display heading. */
export function Heading({ size = 26, style, ...rest }: TProps & { size?: number }) {
  const { c, fonts } = useTheme();
  return (
    <Text
      accessibilityRole="header"
      {...rest}
      style={[{ fontFamily: fonts.headingHeavy, fontSize: size, color: c.text }, style]}
    />
  );
}

/** Cinzel small-caps label, e.g. "UPCOMING ORDER". */
export function Label({ style, color, ...rest }: TProps & { color?: string }) {
  const { c, fonts } = useTheme();
  return (
    <Text
      {...rest}
      style={[
        {
          fontFamily: fonts.label,
          fontSize: 12,
          letterSpacing: 1.7,
          textTransform: 'uppercase',
          color: color ?? c.highlight,
        },
        style,
      ]}
    />
  );
}

/** Inter body text. `muted` for secondary text. */
export function Body({
  style,
  muted,
  weight = 'regular',
  size = 15,
  ...rest
}: TProps & {
  muted?: boolean;
  weight?: 'regular' | 'medium' | 'semibold' | 'bold';
  size?: number;
}) {
  const { c, fonts } = useTheme();
  const family = {
    regular: fonts.body,
    medium: fonts.medium,
    semibold: fonts.semibold,
    bold: fonts.bold,
  }[weight];
  return (
    <Text
      {...rest}
      style={[{ fontFamily: family, fontSize: size, color: muted ? c.muted : c.text }, style]}
    />
  );
}

/** Filled (gold in dark, teal in light) or outlined button, 52 pt tall. */
export function Button({
  title,
  onPress,
  variant = 'filled',
  disabled,
  style,
  testID,
}: {
  title: string;
  onPress?: () => void;
  variant?: 'filled' | 'outline';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}) {
  const { c, fonts, radius } = useTheme();
  const filled = variant === 'filled';
  const bg = disabled ? c.card2 : filled ? c.button : 'transparent';
  const fg = disabled ? c.muted : filled ? c.buttonText : c.accent;
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        {
          minHeight: 52,
          borderRadius: radius.md,
          backgroundColor: bg,
          borderWidth: filled ? 0 : 1.5,
          borderColor: c.accent,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: 16,
          opacity: pressed ? 0.85 : 1,
        },
        style,
      ]}
    >
      <Text style={{ fontFamily: fonts.bold, fontSize: 16, color: fg, textAlign: 'center' }}>
        {title}
      </Text>
    </Pressable>
  );
}

/** Rounded card with the theme's card color and hairline border. */
export function Card({
  children,
  style,
  tone = 'card',
}: {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  tone?: 'card' | 'card2';
}) {
  const { c, radius } = useTheme();
  return (
    <View
      style={[
        {
          backgroundColor: tone === 'card' ? c.card : c.card2,
          borderRadius: radius.lg,
          borderWidth: tone === 'card' ? 1 : 0,
          borderColor: c.line,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

/** Round 44 pt icon button (back, notifications). */
export function IconButton({
  label,
  onPress,
  children,
  plain,
}: {
  label: string;
  onPress?: () => void;
  children: ReactNode;
  plain?: boolean;
}) {
  const { c } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={4}
      style={{
        width: TAP,
        height: TAP,
        borderRadius: TAP / 2,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: plain ? 0 : 1,
        borderColor: c.line,
        backgroundColor: plain ? 'transparent' : c.card,
      }}
    >
      {children}
    </Pressable>
  );
}

/** A labeled text box, 48 pt tall, as in the sign-up mockups. */
export function Field({
  label,
  style,
  ...input
}: TextInputProps & { label: string; style?: StyleProp<ViewStyle> }) {
  const { c, fonts, radius } = useTheme();
  return (
    <View style={[{ gap: 6 }, style]}>
      <Text style={{ fontFamily: fonts.semibold, fontSize: 13, color: c.muted }}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={c.muted}
        {...input}
        style={{
          height: 48,
          borderRadius: radius.sm,
          borderWidth: 1,
          borderColor: c.line,
          backgroundColor: c.card,
          color: c.text,
          paddingHorizontal: 14,
          fontSize: 16,
          fontFamily: fonts.body,
        }}
      />
    </View>
  );
}

/** Outlined status pill ("Active", "Paid", "Collect $200"). */
export function Pill({ text, color }: { text: string; color: string }) {
  const { fonts } = useTheme();
  return (
    <View
      style={{
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20,
        borderWidth: 1.5,
        borderColor: color,
      }}
    >
      <Text style={{ fontFamily: fonts.bold, fontSize: 12, color }}>{text}</Text>
    </View>
  );
}
