import { Stack } from 'expo-router';

import { RoleGate } from '@/components/role-gate';
import { CartProvider } from '@/state/cart';
import { OrdersProvider } from '@/state/orders';
import { useTheme } from '@/theme';

/** Store login: the tab screens, plus full-screen pages (flavor detail, checkout). */
export default function StoreLayout() {
  const { c } = useTheme();
  return (
    <RoleGate role="store">
      <OrdersProvider>
        <CartProvider>
          <Stack
            screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.background } }}
          />
        </CartProvider>
      </OrdersProvider>
    </RoleGate>
  );
}
