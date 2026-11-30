import { AdminShell } from '@/components/admin';
import { RoleGate } from '@/components/role-gate';
import { AdminProvider } from '@/state/admin';

// Admin is built for a laptop browser first (same app, web version). On a
// narrow screen the side menu becomes a strip along the top.
export default function AdminLayout() {
  return (
    <RoleGate role="admin">
      <AdminProvider>
        <AdminShell />
      </AdminProvider>
    </RoleGate>
  );
}
