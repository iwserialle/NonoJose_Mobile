import { RoleTabs } from '@/components/role-tabs';

export default function RepLayout() {
  return (
    <RoleTabs
      role="rep"
      tabs={[
        { name: 'index', title: 'My stores', icon: 'store' },
        { name: 'route', title: 'Route', icon: 'route' },
        { name: 'deck', title: 'Deck', icon: 'deck' },
        { name: 'account', title: 'Account', icon: 'person' },
      ]}
    />
  );
}
