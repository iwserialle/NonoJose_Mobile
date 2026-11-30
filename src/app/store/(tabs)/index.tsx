import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { Icon } from '@/components/icons';
import { Screen } from '@/components/screen';
import { Body, Button, Card, Heading, IconButton, Label, Logo } from '@/components/ui';
import { SAMPLE_STORE, STATUS_LABEL } from '@/data/orders';
import { PRODUCTS, productById, TRAY_PHOTO } from '@/data/products';
import { shortDate } from '@/lib/format';
import { empanadaCount, formatCents, WHOLESALE_RULES } from '@/lib/order-rules';
import { useCart } from '@/state/cart';
import { useNotices } from '@/state/notices';
import { useOrders } from '@/state/orders';
import { useSession } from '@/state/session';
import { useTheme } from '@/theme';

const FAVORITES = ['emp-beef', 'sauce-chimichurri-8oz'];

/** Store Home, approved option A (photo first). */
export default function StoreHome() {
  const { c, radius } = useTheme();
  const { user } = useSession();
  const { upcoming, orders } = useOrders();
  const { replaceAll } = useCart();
  const { unread } = useNotices();
  const next = upcoming[0];
  const last = [...orders].sort((a, b) => b.placedAt.getTime() - a.placedAt.getTime())[0];
  const flavors = (o: typeof next) =>
    o.lines.filter((l) => productById(l.productId)?.kind === 'empanada').length;

  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Logo />
        <View style={{ flex: 1 }}>
          <Body muted size={13}>
            Hola,
          </Body>
          <Heading size={22} numberOfLines={1}>
            {user?.storeName}
          </Heading>
        </View>
        <IconButton
          label={unread ? `Notifications, ${unread} unread` : 'Notifications'}
          onPress={() => router.push('/store/notifications')}
        >
          <Icon name="bell" size={22} color={c.text} />
          {unread ? (
            <View
              style={{
                position: 'absolute',
                top: 9,
                right: 10,
                width: 8,
                height: 8,
                borderRadius: 4,
                backgroundColor: c.highlight,
              }}
            />
          ) : null}
        </IconButton>
      </View>

      {next ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Upcoming order, ${shortDate(next.date)}`}
          onPress={() => router.push(`/store/order/${next.id}`)}
        >
          <Card style={{ borderRadius: radius.xl, overflow: 'hidden' }}>
            <View style={{ height: 170 }}>
              <Image
                source={productById('emp-beef')?.photo}
                accessibilityLabel="Beef empanada cut open"
                contentFit="cover"
                style={{ width: '100%', height: 170 }}
              />
              <View
                style={{
                  position: 'absolute',
                  left: 14,
                  top: 14,
                  backgroundColor: '#090909',
                  paddingHorizontal: 10,
                  paddingVertical: 6,
                  borderRadius: 8,
                }}
              >
                <Label color="#E2BE6E" style={{ fontSize: 11 }}>
                  Upcoming order
                </Label>
              </View>
            </View>
            <View style={{ padding: 16, gap: 10 }}>
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <Heading size={22}>{shortDate(next.date)}</Heading>
                <View
                  style={{
                    paddingHorizontal: 10,
                    paddingVertical: 4,
                    borderRadius: 20,
                    backgroundColor: c.chip,
                  }}
                >
                  <Body weight="semibold" size={13} style={{ color: c.chipText }}>
                    {STATUS_LABEL[next.status]}
                  </Body>
                </View>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Icon
                  name={next.fulfillment === 'delivery' ? 'truck' : 'store'}
                  size={18}
                  color={c.muted}
                />
                <Body muted size={14}>
                  {next.fulfillment === 'delivery'
                    ? `Delivery on your rep's ${SAMPLE_STORE.area} route`
                    : 'Pickup at Parkway Plaza'}
                </Body>
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Body>
                  {empanadaCount(next.lines, PRODUCTS)} empanadas · {flavors(next)} flavors
                </Body>
                <Body weight="bold" style={{ color: c.highlight }}>
                  {formatCents(next.totalCents)}
                </Body>
              </View>
            </View>
          </Card>
        </Pressable>
      ) : (
        <Card style={{ padding: 16, gap: 6 }}>
          <Label>No upcoming orders</Label>
          <Body muted>Start a new order below. We need 2 days&apos; notice.</Body>
        </Card>
      )}

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Button
          title="Start new order"
          style={{ flex: 1 }}
          onPress={() => router.push('/store/products')}
        />
        <Button
          title="Reorder last"
          variant="outline"
          style={{ flex: 1 }}
          disabled={!last}
          onPress={() => {
            if (!last) return;
            replaceAll(last.lines);
            router.push('/store/checkout');
          }}
        />
      </View>

      <View
        style={{
          flexDirection: 'row',
          gap: 10,
          padding: 14,
          borderRadius: radius.md,
          backgroundColor: c.card2,
        }}
      >
        <View style={{ width: 8, borderRadius: 4, backgroundColor: c.accent }} />
        <Body size={14} style={{ flex: 1, lineHeight: 20 }}>
          Order{' '}
          <Body weight="bold" size={14}>
            2 days ahead
          </Body>
          . {WHOLESALE_RULES.minEmpanadas} minimum, mix and match any flavors at{' '}
          {formatCents(WHOLESALE_RULES.pricePerEmpanadaCents)} each.
        </Body>
      </View>

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Label style={{ fontSize: 13 }}>Favorites</Label>
        <Pressable
          accessibilityRole="link"
          onPress={() => router.push('/store/products')}
          style={{ minHeight: 44, justifyContent: 'center' }}
        >
          <Body size={14} style={{ color: c.accent }}>
            See all {PRODUCTS.filter((p) => p.kind === 'empanada').length}
          </Body>
        </Pressable>
      </View>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        {FAVORITES.map((id) => {
          const p = productById(id)!;
          return (
            <Pressable
              key={id}
              accessibilityRole="button"
              accessibilityLabel={p.name}
              style={{ flex: 1 }}
              onPress={() => router.push(`/store/flavor/${id}`)}
            >
              <Card style={{ overflow: 'hidden' }}>
                <Image
                  source={id === 'emp-beef' ? TRAY_PHOTO : p.photo}
                  accessibilityLabel={`${p.name} photo`}
                  contentFit="cover"
                  style={{ width: '100%', height: 90 }}
                />
                <View style={{ padding: 10 }}>
                  <Heading size={16}>{p.name}</Heading>
                  <Body muted size={12} style={{ fontStyle: 'italic' }}>
                    {p.nameEs}
                  </Body>
                </View>
              </Card>
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}
