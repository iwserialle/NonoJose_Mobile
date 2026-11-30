import { Pressable, Text, View } from 'react-native';

import { STEP, useCart } from '@/state/cart';
import { TAP, useTheme } from '@/theme';

/** The approved − count + control. Each press adds or removes STEP empanadas. */
export function Stepper({ productId, name }: { productId: string; name: string }) {
  const { c, fonts } = useTheme();
  const { qty, step } = useCart();
  const n = qty(productId);
  const box = {
    width: TAP,
    height: TAP,
    borderRadius: 12,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  };
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8,
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Fewer ${name}`}
        testID={`minus-${productId}`}
        onPress={() => step(productId, -STEP)}
        style={[box, { borderWidth: 1, borderColor: c.line, backgroundColor: c.background }]}
      >
        <Text style={{ color: c.text, fontSize: 20, fontFamily: fonts.medium }}>−</Text>
      </Pressable>
      <Text
        testID={`qty-${productId}`}
        accessibilityLabel={`${n} ${name}`}
        style={{
          minWidth: 34,
          textAlign: 'center',
          color: c.text,
          fontFamily: fonts.bold,
          fontSize: 17,
        }}
      >
        {n}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`More ${name}`}
        testID={`plus-${productId}`}
        onPress={() => step(productId, STEP)}
        style={[box, { backgroundColor: c.button }]}
      >
        <Text style={{ color: c.buttonText, fontSize: 20, fontFamily: fonts.medium }}>+</Text>
      </Pressable>
    </View>
  );
}
