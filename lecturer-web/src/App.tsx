import { useEffect, useState, type FormEvent } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { AuthProvider, useAuth } from './auth/AuthProvider';
import RequirePermission from './auth/RequirePermission';
import StaffSidebar from './components/StaffSidebar';
import AuditLog from './pages/admin/AuditLog';
import DeviceAdmin from './pages/admin/DeviceAdmin';
import CrossDepartmentSessions from './pages/superadmin/CrossDepartmentSessions';
import RoleAssignment from './pages/superadmin/RoleAssignment';
import UserManagement from './pages/superadmin/UserManagement';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false },
    mutations: { retry: false },
  },
});

function apiUrl(path: string): string {
  const configured = import.meta.env.VITE_API_BASE_URL;
  if (typeof configured !== 'string' || configured.length === 0) return path;
  return `${configured.replace(/\/+$/, '')}${path}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function loginToken(value: unknown): string | null {
  if (!isRecord(value)) return null;
  if (typeof value.token === 'string') return value.token;
  if (isRecord(value.data) && typeof value.data.token === 'string') return value.data.token;
  return null;
}

function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const response = await fetch(apiUrl('/api/auth/staff/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ identifier, password }),
      });

      if (response.status === 403) {
        setError('HTTP 403 • Channel Guard');
        return;
      }
      if (!response.ok) {
        setError(`Login failed (${response.status})`);
        return;
      }

      const token = loginToken(await response.json() as unknown);
      if (!token) {
        setError('Login response did not contain a staff token.');
        return;
      }
      login(token);
      const state = location.state as { from?: { pathname?: string } } | null;
      navigate(state?.from?.pathname ?? '/admin/devices', { replace: true });
    } catch {
      setError('Unable to reach the staff login service.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fafafa] p-4">
      <form onSubmit={submit} className="pc-card w-full max-w-md space-y-4">
        <h1 className="text-xl font-semibold">Staff login</h1>
        {error && (
          <div role="alert" className="rounded-xl border border-red-700 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        )}
        <label className="block text-sm font-medium">
          Staff ID or email
          <input className="pc-input mt-2" value={identifier} onChange={(event) => setIdentifier(event.target.value)} required />
        </label>
        <label className="block text-sm font-medium">
          Password
          <input type="password" className="pc-input mt-2" value={password} onChange={(event) => setPassword(event.target.value)} required />
        </label>
        <button type="submit" className="pc-btn-primary w-full" disabled={submitting}>
          {submitting ? 'Signing in...' : 'Sign in'}
        </button>
      </form>
    </main>
  );
}

function UnauthorizedPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fafafa] p-4">
      <section className="pc-card max-w-md text-center" role="alert">
        <h1 className="text-xl font-semibold">403 • Access denied</h1>
        <p className="mt-2 text-sm text-[#0009]">Your staff account does not have permission to view this page.</p>
      </section>
    </main>
  );
}

function StaffShell() {
  return (
    <div className="flex min-h-screen bg-[#fafafa]">
      <StaffSidebar />
      <div className="min-w-0 flex-1">
        <Outlet />
      </div>
    </div>
  );
}

function UnknownRoute() {
  const { hasPermission, isAuthenticated, isLoading } = useAuth();
  if (isLoading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (hasPermission('devices:view')) return <Navigate to="/admin/devices" replace />;
  if (hasPermission('audit:view')) return <Navigate to="/admin/audit" replace />;
  if (hasPermission('users:manage')) return <Navigate to="/admin/users" replace />;
  if (hasPermission('roles:assign')) return <Navigate to="/admin/roles" replace />;
  if (hasPermission('sessions:view-all')) return <Navigate to="/admin/sessions" replace />;
  return <Navigate to="/unauthorized" replace />;
}

function AppRoutes() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const handleExpired = () => {
      logout();
      navigate('/login', { replace: true });
    };
    window.addEventListener('powercode:auth-expired', handleExpired);
    return () => window.removeEventListener('powercode:auth-expired', handleExpired);
  }, [logout, navigate]);

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />

      <Route element={<RequirePermission permission="devices:view"><StaffShell /></RequirePermission>}>
        <Route path="/admin/devices" element={<DeviceAdmin />} />
      </Route>
      <Route element={<RequirePermission permission="audit:view"><StaffShell /></RequirePermission>}>
        <Route path="/admin/audit" element={<AuditLog />} />
      </Route>
      <Route element={<RequirePermission permission="users:manage"><StaffShell /></RequirePermission>}>
        <Route path="/admin/users" element={<UserManagement />} />
      </Route>
      <Route element={<RequirePermission permission="roles:assign"><StaffShell /></RequirePermission>}>
        <Route path="/admin/roles" element={<RoleAssignment />} />
      </Route>
      <Route element={<RequirePermission permission="sessions:view-all"><StaffShell /></RequirePermission>}>
        <Route path="/admin/sessions" element={<CrossDepartmentSessions />} />
      </Route>

      <Route path="*" element={<UnknownRoute />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </QueryClientProvider>
    </BrowserRouter>
  );
}
