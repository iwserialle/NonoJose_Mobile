import { RoleTabs } from '@/components/role-tabs';

// Admin is built for a laptop browser first (same app, web version). On a
// phone it uses the same tabs.
export default function AdminLayout() {
  return (
    <RoleTabs
      role="admin"
      tabs={[
        { name: 'index', title: 'Dashboard', icon: 'chart' },
        { name: 'production', title: 'Production', icon: 'list' },
        { name: 'orders', title: 'Orders', icon: 'truck' },
        { name: 'stores', title: 'Stores & reps', icon: 'store' },
        { name: 'settings', title: 'Products & areas', icon: 'settings' },
      ]}
    />
  );
}
