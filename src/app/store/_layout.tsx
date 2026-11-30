import { Stack } from 'expo-router';

import { RoleGate } from '@/components/role-gate';
import { CartProvider } from '@/state/cart';
import { NoticesProvider } from '@/state/notices';
import { OrdersProvider } from '@/state/orders';
import { useTheme } from '@/theme';

/** Store login: the tab screens, plus full-screen pages (flavor detail, checkout). */
export default function StoreLayout() {
  const { c } = useTheme();
  return (
    <RoleGate role="store">
      <OrdersProvider>
        <NoticesProvider>
          <CartProvider>
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: c.background },
              }}
            />
          </CartProvider>
        </NoticesProvider>
      </OrdersProvider>
    </RoleGate>
  );
}
