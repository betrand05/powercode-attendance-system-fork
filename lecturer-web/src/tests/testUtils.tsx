import type { ReactElement } from 'react';
import { render } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from '../auth/AuthProvider';
import RequirePermission from '../auth/RequirePermission';
import type { Permission, StaffRole } from '../auth/permissions';
import DeviceAdmin from '../pages/admin/DeviceAdmin';
import UserManagement from '../pages/superadmin/UserManagement';
import RoleAssignment from '../pages/superadmin/RoleAssignment';
import CrossDepartmentSessions from '../pages/superadmin/CrossDepartmentSessions';

interface RenderWithAppOptions {
  initialEntries: string[];
  token?: string;
  role?: StaffRole;
  studentLogin?: boolean;
}

function encode(value: unknown): string {
  return btoa(JSON.stringify(value)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function makeStaffToken(role: StaffRole, expired = false): string {
  const header = encode({ alg: 'none', typ: 'JWT' });
  const payload = encode({
    sub: 'staff-test',
    role,
    staff_name: 'Test Staff',
    exp: expired ? Math.floor(Date.now() / 1000) - 60 : Math.floor(Date.now() / 1000) + 3600,
  });
  return `${header}.${payload}.signature`;
}

function LoginPage() {
  const location = useLocation();
  return (
    <main>
      <h1>Staff login</h1>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void fetch('/api/auth/staff/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: 'student' }),
          }).then(async (response) => {
            if (response.status === 403) {
              const data = await response.json() as { error?: { message?: string } };
              const target = document.querySelector('[data-channel-error]');
              if (target) target.textContent = data.error?.message ?? 'Staff login channel only';
            }
          });
        }}
      >
        <button type="submit">Sign in</button>
      </form>
      <p data-channel-error />
      <span>{location.pathname}</span>
    </main>
  );
}

function UnauthorizedPage() {
  return <h1>Unauthorized</h1>;
}

function GuardedRoute({ permission }: { permission: Permission }) {
  return (
    <RequirePermission permission={permission}>
      <Outlet />
    </RequirePermission>
  );
}

export function renderWithApp({
  initialEntries,
  token,
  role,
  studentLogin = false,
}: RenderWithAppOptions) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  const resolvedToken = token ?? (role ? makeStaffToken(role) : makeStaffToken('LECTURER'));
  localStorage.setItem('powercode_staff_jwt', resolvedToken);

  const app = (
    <MemoryRouter initialEntries={studentLogin ? ['/login'] : initialEntries}>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/unauthorized" element={<UnauthorizedPage />} />
            <Route element={<GuardedRoute permission="devices:view" />}>
              <Route path="/admin/devices" element={<DeviceAdmin />} />
            </Route>
            <Route element={<GuardedRoute permission="users:manage" />}>
              <Route path="/admin/users" element={<UserManagement />} />
            </Route>
            <Route element={<GuardedRoute permission="roles:assign" />}>
              <Route path="/admin/roles" element={<RoleAssignment />} />
            </Route>
            <Route element={<GuardedRoute permission="sessions:view-all" />}>
              <Route path="/admin/sessions" element={<CrossDepartmentSessions />} />
            </Route>
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </AuthProvider>
      </QueryClientProvider>
    </MemoryRouter>
  );

  return { ...render(app), queryClient };
}

export function renderElement(element: ReactElement) {
  return render(element);
}
