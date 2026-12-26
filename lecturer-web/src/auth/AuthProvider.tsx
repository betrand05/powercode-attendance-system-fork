import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { roleHasPermission, type Permission, type StaffRole } from './permissions';

export const STAFF_JWT_STORAGE_KEY = 'powercode_staff_jwt';

export interface StaffUser {
  staff_id: string;
  role: StaffRole;
  staff_name?: string;
  email?: string;
  exp: number;
}

interface AuthContextValue {
  user: StaffUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (token: string, user?: Partial<StaffUser>) => void;
  logout: () => void;
  hasRole: (role: StaffRole) => boolean;
  hasAnyRole: (roles: StaffRole[]) => boolean;
  hasPermission: (permission: Permission) => boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isStaffRole(value: unknown): value is StaffRole {
  return value === 'LECTURER' || value === 'ADMIN' || value === 'SUPER_ADMIN';
}

function decodeJwtPayload(token: string): StaffUser | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const binary = window.atob(padded);
    const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
    const payload: unknown = JSON.parse(new TextDecoder().decode(bytes));

    if (!isRecord(payload) || (typeof payload.sub !== 'string' && typeof payload.sub !== 'number')) {
      return null;
    }
    if (!isStaffRole(payload.role) || typeof payload.exp !== 'number') {
      return null;
    }
    if (!Number.isFinite(payload.exp) || payload.exp * 1000 <= Date.now()) {
      return null;
    }

    return {
      staff_id: String(payload.sub),
      role: payload.role,
      staff_name: typeof payload.staff_name === 'string' ? payload.staff_name : undefined,
      email: typeof payload.email === 'string' ? payload.email : undefined,
      exp: payload.exp,
    };
  } catch {
    return null;
  }
}

function clearStoredToken(): void {
  try {
    window.localStorage.removeItem(STAFF_JWT_STORAGE_KEY);
  } catch {
    // Storage may be unavailable (for example, privacy restrictions).
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<StaffUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    clearStoredToken();
  }, []);

  const applyToken = useCallback(
    (nextToken: string, metadata?: Partial<StaffUser>): boolean => {
      const decoded = decodeJwtPayload(nextToken);
      if (!decoded) {
        logout();
        return false;
      }

      const nextUser: StaffUser = {
        ...decoded,
        staff_name: typeof metadata?.staff_name === 'string' ? metadata.staff_name : decoded.staff_name,
        email: typeof metadata?.email === 'string' ? metadata.email : decoded.email,
      };

      setToken(nextToken);
      setUser(nextUser);
      try {
        window.localStorage.setItem(STAFF_JWT_STORAGE_KEY, nextToken);
      } catch {
        // Authentication can still work in memory if storage is unavailable.
      }
      return true;
    },
    [logout],
  );

  useEffect(() => {
    let storedToken: string | null = null;
    try {
      storedToken = window.localStorage.getItem(STAFF_JWT_STORAGE_KEY);
    } catch {
      storedToken = null;
    }

    if (storedToken) {
      applyToken(storedToken);
    } else {
      setToken(null);
      setUser(null);
    }
    setIsLoading(false);
  }, [applyToken]);

  useEffect(() => {
    if (!user) return;

    const expiresIn = user.exp * 1000 - Date.now();
    if (expiresIn <= 0) {
      logout();
      return;
    }

    const timeout = window.setTimeout(logout, expiresIn);
    return () => window.clearTimeout(timeout);
  }, [logout, user]);

  const login = useCallback(
    (nextToken: string, metadata?: Partial<StaffUser>) => {
      applyToken(nextToken, metadata);
    },
    [applyToken],
  );

  const isAuthenticated = Boolean(token && user && user.exp * 1000 > Date.now());

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isAuthenticated,
      isLoading,
      login,
      logout,
      hasRole: (role: StaffRole) => user?.role === role,
      hasAnyRole: (roles: StaffRole[]) => Boolean(user && roles.includes(user.role)),
      hasPermission: (permission: Permission) =>
        Boolean(user && roleHasPermission(user.role, permission)),
    }),
    [isAuthenticated, isLoading, login, logout, token, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
