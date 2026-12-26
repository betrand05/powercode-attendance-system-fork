export const DEVICES_VIEW = 'devices:view';
export const DEVICES_REVOKE = 'devices:revoke';
export const ATTENDANCE_MANUAL_EXCEPTION = 'attendance:manual-exception';
export const AUDIT_VIEW = 'audit:view';
export const USERS_MANAGE = 'users:manage';
export const ROLES_ASSIGN = 'roles:assign';
export const SESSIONS_VIEW_ALL = 'sessions:view-all';

export const PERMISSIONS = {
  DEVICES_VIEW,
  DEVICES_REVOKE,
  ATTENDANCE_MANUAL_EXCEPTION,
  AUDIT_VIEW,
  USERS_MANAGE,
  ROLES_ASSIGN,
  SESSIONS_VIEW_ALL,
} as const;

export type Permission =
  | typeof DEVICES_VIEW
  | typeof DEVICES_REVOKE
  | typeof ATTENDANCE_MANUAL_EXCEPTION
  | typeof AUDIT_VIEW
  | typeof USERS_MANAGE
  | typeof ROLES_ASSIGN
  | typeof SESSIONS_VIEW_ALL;

export type StaffRole = 'LECTURER' | 'ADMIN' | 'SUPER_ADMIN';

export const ROLE_PERMISSIONS: Record<StaffRole, Permission[]> = {
  LECTURER: [],
  ADMIN: [
    'devices:view',
    'devices:revoke',
    'attendance:manual-exception',
    'audit:view',
  ],
  SUPER_ADMIN: [
    'devices:view',
    'devices:revoke',
    'attendance:manual-exception',
    'audit:view',
    'users:manage',
    'roles:assign',
    'sessions:view-all',
  ],
};

export function getPermissionsForRole(role: StaffRole): Permission[] {
  return [...ROLE_PERMISSIONS[role]];
}

export function roleHasPermission(role: StaffRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}
