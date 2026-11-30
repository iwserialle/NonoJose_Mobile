import { router, Slot, useGlobalSearchParams, usePathname, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Body, Heading, Label, Logo } from '@/components/ui';
import { LOGO_BLACK } from '@/theme/colors';
import { useTheme } from '@/theme';

const GOLD = '#E2BE6E';
const NAV_TEXT = '#D6E3E1';

type NavItem = { label: string; href: Href; active: (path: string, show?: string) => boolean };

const NAV: NavItem[] = [
  { label: 'Dashboard', href: '/admin', active: (p) => p === '/admin' },
  {
    label: 'Orders',
    href: '/admin/orders',
    active: (p, s) => p === '/admin/orders' && s !== 'delivery',
  },
  {
    label: 'Deliveries',
    href: { pathname: '/admin/orders', params: { show: 'delivery' } },
    active: (p, s) => p === '/admin/orders' && s === 'delivery',
  },
  { label: 'Production', href: '/admin/production', active: (p) => p === '/admin/production' },
  { label: 'Stores', href: '/admin/stores', active: (p) => p === '/admin/stores' },
  { label: 'Reps', href: '/admin/stores', active: () => false },
  { label: 'Products & prices', href: '/admin/products', active: (p) => p === '/admin/products' },
  { label: 'Delivery areas', href: '/admin/products', active: () => false },
  { label: 'Account', href: '/admin/account', active: (p) => p === '/admin/account' },
];

/** Wide enough for the side menu (laptop); narrower screens get a menu strip on top. */
export const WIDE = 820;

/** The admin frame from the mockups: black side menu with the logo, page on the right. */
export function AdminShell() {
  const { c, fonts } = useTheme();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const path = usePathname();
  const { show } = useGlobalSearchParams<{ show?: string }>();
  const wide = width >= WIDE;

  const item = (n: NavItem) => {
    const on = n.active(path, show);
    return (
      <Pressable
        key={n.label}
        accessibilityRole="link"
        accessibilityState={{ selected: on }}
        onPress={() => router.navigate(n.href)}
        style={{
          minHeight: 44,
          justifyContent: 'center',
          paddingHorizontal: 14,
          borderRadius: 10,
          backgroundColor: on ? GOLD : 'transparent',
        }}
      >
        <Text
          style={{ fontFamily: fonts.semibold, fontSize: 15, color: on ? LOGO_BLACK : NAV_TEXT }}
        >
          {n.label}
        </Text>
      </Pressable>
    );
  };

  return (
    <View
      style={{ flex: 1, flexDirection: wide ? 'row' : 'column', backgroundColor: c.background }}
    >
      {wide ? (
        <View
          accessibilityRole="menu"
          style={{
            width: 220,
            backgroundColor: LOGO_BLACK,
            paddingVertical: 24,
            paddingHorizontal: 16,
            gap: 6,
          }}
        >
          <View style={{ marginLeft: 8, marginBottom: 14 }}>
            <Logo size={110} radius={0} />
          </View>
          {NAV.slice(0, -1).map(item)}
          <View style={{ flex: 1 }} />
          {item(NAV[NAV.length - 1])}
        </View>
      ) : (
        <View style={{ backgroundColor: LOGO_BLACK, paddingTop: insets.top + 6, paddingBottom: 6 }}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 12, gap: 4, alignItems: 'center' }}
          >
            <Logo size={40} radius={8} />
            {NAV.map(item)}
          </ScrollView>
        </View>
      )}
      <View style={{ flex: 1, minWidth: 0 }}>
        <Slot />
      </View>
    </View>
  );
}

/** A page of the admin site: title, muted line, optional buttons on the right. */
export function AdminPage({
  title,
  sub,
  actions,
  children,
}: {
  title: string;
  sub?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const { c } = useTheme();
  const { width } = useWindowDimensions();
  const pad = width >= WIDE ? 32 : 16;
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: c.background }}
      contentContainerStyle={{ padding: pad, paddingTop: 28, gap: 20 }}
    >
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: 12,
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <View style={{ flexShrink: 1 }}>
          <Heading size={30}>{title}</Heading>
          {sub ? (
            <Body muted size={13}>
              {sub}
            </Body>
          ) : null}
        </View>
        {actions ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{actions}</View>
        ) : null}
      </View>
      {children}
    </ScrollView>
  );
}

/** Small admin button: filled gold/teal or a card-colored outline. */
export function AdminButton({
  title,
  onPress,
  filled,
  testID,
}: {
  title: string;
  onPress?: () => void;
  filled?: boolean;
  testID?: string;
}) {
  const { c, fonts } = useTheme();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        height: 44,
        paddingHorizontal: 16,
        borderRadius: 10,
        justifyContent: 'center',
        backgroundColor: filled ? c.button : c.card,
        borderWidth: filled ? 0 : 1,
        borderColor: c.line,
        opacity: pressed ? 0.85 : 1,
      })}
    >
      <Text
        style={{
          fontFamily: filled ? fonts.bold : fonts.semibold,
          fontSize: 14,
          color: filled ? c.buttonText : c.text,
        }}
      >
        {title}
      </Text>
    </Pressable>
  );
}

/** Number tile: Cinzel label, big Playfair number, muted line. */
export function Kpi({
  label,
  value,
  sub,
  color,
  size = 30,
}: {
  label: string;
  value: string;
  sub?: string;
  color?: string;
  size?: number;
}) {
  const { c, fonts } = useTheme();
  return (
    <View
      accessibilityLabel={`${label}: ${value}`}
      style={{
        flexGrow: 1,
        flexBasis: 170,
        paddingVertical: 16,
        paddingHorizontal: 18,
        borderRadius: 16,
        backgroundColor: c.card,
        borderWidth: 1,
        borderColor: c.line,
      }}
    >
      <Label color={c.muted} style={{ fontSize: 11 }}>
        {label}
      </Label>
      <Text
        style={{
          fontFamily: fonts.headingHeavy,
          fontSize: size,
          paddingTop: 6,
          color: color ?? c.text,
        }}
      >
        {value}
      </Text>
      {sub ? (
        <Body muted size={12} style={{ paddingTop: 2 }}>
          {sub}
        </Body>
      ) : null}
    </View>
  );
}

/** Rounded card section with an optional Playfair title and button. */
export function Section({
  title,
  action,
  children,
  grow = 1,
  basis,
}: {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  grow?: number;
  /** Width to start from when sections sit side by side in a row. Leave out in a column. */
  basis?: number;
}) {
  const { c, fonts } = useTheme();
  return (
    <View
      style={{
        ...(basis ? { flexGrow: grow, flexBasis: basis } : null),
        minWidth: 0,
        padding: 18,
        borderRadius: 16,
        backgroundColor: c.card,
        borderWidth: 1,
        borderColor: c.line,
        gap: 8,
      }}
    >
      {title ? (
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <Heading size={20} style={{ fontFamily: fonts.heading }}>
            {title}
          </Heading>
          {action}
        </View>
      ) : null}
      {children}
    </View>
  );
}

export type Column<T> = {
  key: string;
  label: string;
  width: number;
  align?: 'left' | 'right';
  render: (row: T) => ReactNode;
};

/** A plain table that scrolls sideways when the screen is narrow. */
export function Table<T>({
  columns,
  rows,
  rowKey,
}: {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
}) {
  const { c, fonts } = useTheme();
  const minWidth = columns.reduce((n, col) => n + col.width, 0);
  const cell = (col: Column<T>, content: ReactNode, head = false) => (
    <View
      key={col.key}
      style={{
        flexGrow: col.width,
        flexBasis: col.width,
        paddingVertical: head ? 8 : 10,
        paddingHorizontal: 6,
      }}
    >
      {typeof content === 'string' || typeof content === 'number' ? (
        <Text
          style={{
            fontFamily: head ? fonts.semibold : fonts.body,
            fontSize: 14,
            color: head ? c.muted : c.text,
            textAlign: col.align ?? 'left',
            fontVariant: ['tabular-nums'],
          }}
        >
          {content}
        </Text>
      ) : (
        content
      )}
    </View>
  );
  return (
    <ScrollView horizontal contentContainerStyle={{ flexGrow: 1 }}>
      <View style={{ flexGrow: 1, minWidth }}>
        <View style={{ flexDirection: 'row' }}>
          {columns.map((col) => cell(col, col.label, true))}
        </View>
        {rows.map((r) => (
          <View
            key={rowKey(r)}
            style={{ flexDirection: 'row', borderTopWidth: 1, borderTopColor: c.line }}
          >
            {columns.map((col) => cell(col, col.render(r)))}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

/** Bold or colored text inside a table cell. */
export function CellText({
  children,
  color,
  bold,
  align,
}: {
  children: ReactNode;
  color?: string;
  bold?: boolean;
  align?: 'left' | 'right';
}) {
  const { c, fonts } = useTheme();
  return (
    <Text
      style={{
        fontFamily: bold ? fonts.bold : fonts.body,
        fontSize: 14,
        color: color ?? c.text,
        textAlign: align ?? 'left',
        fontVariant: ['tabular-nums'],
      }}
    >
      {children}
    </Text>
  );
}
