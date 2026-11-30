import { RoleTabs } from '@/components/role-tabs';

export default function StoreLayout() {
  return (
    <RoleTabs
      role="store"
      tabs={[
        { name: 'index', title: 'Home', icon: 'home' },
        { name: 'products', title: 'Products', icon: 'grid' },
        { name: 'orders', title: 'Orders', icon: 'receipt' },
        { name: 'account', title: 'Account', icon: 'person' },
      ]}
    />
  );
}
