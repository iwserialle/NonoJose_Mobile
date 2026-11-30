import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icons';
import { Stepper } from '@/components/stepper';
import { Body, Button, Card, Heading, Label } from '@/components/ui';
import { productById } from '@/data/products';
import { formatCents } from '@/lib/order-rules';
import { useTheme } from '@/theme';

/** Flavor detail: photo, ingredients, allergens, cooking, and the quantity. */
export default function FlavorDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { c, radius } = useTheme();
  const insets = useSafeAreaInsets();
  const p = productById(String(id));
  const back = () => (router.canGoBack() ? router.back() : router.replace('/store/products'));

  if (!p) {
    return (
      <View
        style={{
          flex: 1,
          padding: 24,
          paddingTop: insets.top + 24,
          gap: 16,
          backgroundColor: c.background,
        }}
      >
        <Heading>Flavor not found</Heading>
        <Button title="Back to products" onPress={() => router.replace('/store/products')} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 16 }}>
        <View
          style={{
            height: 270,
            backgroundColor: p.photo ? '#090909' : c.card2,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {p.photo ? (
            <Image
              source={p.photo}
              accessibilityLabel={`${p.name} empanada cut open showing the filling`}
              contentFit="cover"
              style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
            />
          ) : (
            <Label color={c.muted}>Photo coming</Label>
          )}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back to products"
            onPress={back}
            style={{
              position: 'absolute',
              top: insets.top + 6,
              left: 16,
              width: 44,
              height: 44,
              borderRadius: 22,
              backgroundColor: 'rgba(9,9,9,.75)',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="back" size={22} color="#FBF5EC" strokeWidth={2} />
          </Pressable>
        </View>

        <View style={{ paddingHorizontal: 20, paddingTop: 18, gap: 14 }}>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
            }}
          >
            <View style={{ flex: 1 }}>
              <Heading size={30} style={{ lineHeight: 36 }}>
                {p.name}
              </Heading>
              {p.nameEs ? (
                <Body muted size={15} style={{ fontStyle: 'italic' }}>
                  {p.nameEs}
                </Body>
              ) : null}
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Heading size={22} style={{ color: c.highlight }}>
                {formatCents(p.priceCents)}
              </Heading>
              <Body muted size={12}>
                {p.kind === 'empanada' ? 'each, frozen' : 'per jar'}
              </Body>
            </View>
          </View>

          <View style={{ gap: 6 }}>
            <Label>Ingredients</Label>
            <Body size={14} style={{ lineHeight: 21 }}>
              {p.ingredients}
            </Body>
          </View>

          <View style={{ padding: 12, borderRadius: radius.sm, backgroundColor: c.card2 }}>
            <Body size={13} style={{ lineHeight: 19 }}>
              <Body weight="bold" size={13}>
                Contains:{' '}
              </Body>
              {p.allergens ?? '[Allergens to confirm with the kitchen]'}
            </Body>
          </View>

          {p.kind === 'empanada' ? (
            <View style={{ gap: 8 }}>
              <Label>Cook from frozen</Label>
              <View style={{ flexDirection: 'row', gap: 10 }}>
                {['Air fryer', 'Oven'].map((how) => (
                  <Card key={how} style={{ flex: 1, padding: 12, borderRadius: radius.md }}>
                    <Body weight="bold">{how}</Body>
                    <Body muted size={13} style={{ paddingTop: 2 }}>
                      375°F · 12 min
                    </Body>
                  </Card>
                ))}
              </View>
              <Body muted size={12}>
                Keep frozen at 0°F until cooking. Times to be confirmed by the kitchen.
              </Body>
            </View>
          ) : null}
        </View>
      </ScrollView>

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          paddingHorizontal: 20,
          paddingTop: 12,
          paddingBottom: insets.bottom + 14,
          borderTopWidth: 1,
          borderTopColor: c.line,
          backgroundColor: c.card,
        }}
      >
        <Stepper productId={p.id} name={p.name} />
        <Button title="Update order" style={{ flex: 1 }} onPress={back} />
      </View>
    </View>
  );
}
