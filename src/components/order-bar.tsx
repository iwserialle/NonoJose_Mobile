import { router } from 'expo-router';
import { View } from 'react-native';

import { Body, Button } from '@/components/ui';
import { formatCents, meetsMinimum, stillNeeded, WHOLESALE_RULES } from '@/lib/order-rules';
import { useCart } from '@/state/cart';
import { useTheme } from '@/theme';

/** Bottom bar on Products: progress toward the 100 minimum and the checkout button. */
export function OrderBar() {
  const { c } = useTheme();
  const { count, subtotal } = useCart();
  const min = WHOLESALE_RULES.minEmpanadas;
  const ok = meetsMinimum(count);
  const pct = Math.min(1, count / min);
  return (
    <View
      style={{
        paddingHorizontal: 20,
        paddingTop: 12,
        paddingBottom: 14,
        borderTopWidth: 1,
        borderTopColor: c.line,
        backgroundColor: c.card,
        gap: 10,
      }}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Body size={14}>
          <Body weight="bold" size={14}>
            {count}
          </Body>{' '}
          of {min} minimum
        </Body>
        <Body muted size={14}>
          {formatCents(subtotal)}
        </Body>
      </View>
      <View
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: min, now: Math.min(count, min) }}
        style={{ height: 8, borderRadius: 4, backgroundColor: c.card2, overflow: 'hidden' }}
      >
        <View
          style={{ width: `${pct * 100}%`, height: 8, borderRadius: 4, backgroundColor: c.accent }}
        />
      </View>
      <Button
        testID="to-checkout"
        disabled={!ok}
        title={
          ok
            ? `Check out · ${formatCents(subtotal)}`
            : `Add ${stillNeeded(count)} more to check out`
        }
        onPress={() => router.push('/store/checkout')}
      />
    </View>
  );
}
