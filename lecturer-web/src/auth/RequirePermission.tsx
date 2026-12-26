import type { ReactNode } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from './AuthProvider';
import type { Permission } from './permissions';

interface RequirePermissionProps {
  permission: Permission;
  redirectTo?: string;
  children?: ReactNode;
}

export default function RequirePermission({
  permission,
  redirectTo = '/unauthorized',
  children,
}: RequirePermissionProps) {
  const { isAuthenticated, isLoading, hasPermission } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div
        className="flex min-h-screen items-center justify-center bg-[#fafafa]"
        aria-live="polite"
        aria-busy="true"
      >
        <div
          className="h-8 w-8 animate-spin rounded-full border-4 border-[#0b57d0]/25 border-t-[#0b57d0]"
          role="status"
        >
          <span className="sr-only">Loading</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!hasPermission(permission)) {
    return <Navigate to={redirectTo} replace />;
  }

  return <>{children ?? <Outlet />}</>;
}

// Frontend RBAC is a UX convenience only; the Node.js/Express backend enforces the real security boundary.
