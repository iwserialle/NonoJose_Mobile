import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { OrderBar } from '@/components/order-bar';
import { Stepper } from '@/components/stepper';
import { Body, Heading, Label } from '@/components/ui';
import { PRODUCTS, type Category } from '@/data/products';
import { useTheme } from '@/theme';

const FILTERS: { key: Category | 'all'; title: string }[] = [
  { key: 'all', title: 'All' },
  { key: 'savory', title: 'Savory' },
  { key: 'veggie', title: 'Veggie' },
  { key: 'sweet', title: 'Sweet' },
  { key: 'sauce', title: 'Sauce' },
];

const GAP = 12;
/** Card parts that are not the photo: name block plus the − / + row. */
const CARD_TEXT_HEIGHT = 118;

/**
 * Store Products. Cards come two across and two down per screen, and the photo
 * takes whatever height is left, so the − and + buttons always stay visible
 * (fixed photo heights hid them; fixed in the approved mockup).
 */
export default function Products() {
  const { c, radius } = useTheme();
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<Category | 'all'>('all');
  const [grid, setGrid] = useState({ w: 0, h: 0 });
  const items = PRODUCTS.filter((p) => filter === 'all' || p.category === filter);
  // Two rows fill the visible area; never so short that the photo disappears.
  const cardH = Math.max(CARD_TEXT_HEIGHT + 80, (grid.h - 6 - 12 - GAP) / 2);
  const cardW = grid.w ? (grid.w - 40 - GAP) / 2 : '47%';

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <View
        style={{ paddingTop: insets.top + 12, paddingHorizontal: 20, paddingBottom: 10, gap: 12 }}
      >
        <Heading size={28}>Our empanadas</Heading>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8 }}
        >
          {FILTERS.map((f) => {
            const on = f.key === filter;
            return (
              <Pressable
                key={f.key}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                onPress={() => setFilter(f.key)}
                style={{
                  minHeight: 36,
                  justifyContent: 'center',
                  paddingHorizontal: 14,
                  borderRadius: 20,
                  backgroundColor: on ? c.button : 'transparent',
                  borderWidth: on ? 0 : 1,
                  borderColor: c.line,
                }}
              >
                <Body weight="semibold" size={13} style={{ color: on ? c.buttonText : c.text }}>
                  {f.title}
                </Body>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        onLayout={(e) => setGrid({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 6,
          paddingBottom: 12,
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: GAP,
        }}
      >
        {items.map((p) => (
          <View
            key={p.id}
            testID={`card-${p.id}`}
            style={{
              width: cardW,
              height: cardH,
              borderRadius: radius.lg,
              overflow: 'hidden',
              backgroundColor: c.card,
              borderWidth: 1,
              borderColor: c.line,
            }}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${p.name} details`}
              onPress={() => router.push(`/store/flavor/${p.id}`)}
              style={{
                flex: 1,
                minHeight: 0,
                backgroundColor: c.card2,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {p.photo ? (
                <Image
                  source={p.photo}
                  accessibilityLabel={`${p.name} photo`}
                  contentFit="cover"
                  style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
                />
              ) : (
                <Label color={c.muted} style={{ fontSize: 10 }}>
                  Photo coming
                </Label>
              )}
            </Pressable>
            <View style={{ paddingHorizontal: 10, paddingTop: 8, paddingBottom: 10, gap: 6 }}>
              <View>
                <Heading size={16} numberOfLines={1} style={{ lineHeight: 20 }}>
                  {p.name}
                </Heading>
                <Body muted size={12} numberOfLines={1} style={{ fontStyle: 'italic' }}>
                  {p.nameEs ?? ' '}
                </Body>
              </View>
              <Stepper productId={p.id} name={p.name} />
            </View>
          </View>
        ))}
      </ScrollView>
      <OrderBar />
    </View>
  );
}
