import { NavLink } from 'react-router-dom';
import { useAuth } from '../auth/AuthProvider';
import type { Permission } from '../auth/permissions';

interface NavigationItem {
  permission: Permission;
  label: string;
  to: string;
  icon: string;
}

const navigationItems: NavigationItem[] = [
  { permission: 'devices:view', label: 'Device Admin', to: '/admin/devices', icon: 'devices' },
  { permission: 'audit:view', label: 'Audit Logs', to: '/admin/audit', icon: 'fact_check' },
  { permission: 'users:manage', label: 'Academic & User Admin', to: '/admin/users', icon: 'school' },
  { permission: 'roles:assign', label: 'Role Assignment', to: '/admin/roles', icon: 'admin_panel_settings' },
  { permission: 'sessions:view-all', label: 'Cross-Dept Sessions', to: '/admin/sessions', icon: 'event_note' },
];

export default function StaffSidebar() {
  const { hasPermission, user } = useAuth();

  return (
    <aside className="w-72 shrink-0 border-r border-[#d7d7d8] bg-white p-4">
      <div className="mb-6 px-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#666666]">PowerCode</p>
        <p className="mt-1 truncate text-sm font-medium text-black">{user?.staff_name ?? user?.staff_id}</p>
      </div>
      <nav aria-label="Staff navigation" className="space-y-1">
        {navigationItems
          .filter((item) => hasPermission(item.permission))
          .map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `pc-nav-item ${isActive ? 'pc-nav-item-active' : ''}`
              }
            >
              <span className="material-icons text-xl text-[#666666]" aria-hidden="true">
                {item.icon}
              </span>
              <span>{item.label}</span>
            </NavLink>
          ))}
      </nav>
    </aside>
  );
}
