import { apiRequest } from './apiClient';

export interface Department {
  id: string;
  dept_name: string;
}

export interface Course {
  id: string;
  course_code: string;
  course_name: string;
}

export type StaffRole = 'LECTURER' | 'ADMIN' | 'SUPER_ADMIN';

export interface StaffAccount {
  staff_id: string;
  staff_name: string;
  email: string;
  role: StaffRole;
}

export function listDepartments(): Promise<Department[]> {
  return apiRequest<Department[]>('/api/departments');
}

export function createDepartment(
  payload: { dept_name: string },
): Promise<Department> {
  return apiRequest<Department>('/api/departments', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function listCourses(): Promise<Course[]> {
  return apiRequest<Course[]>('/api/courses');
}

export function createCourse(
  payload: { course_code: string; course_name: string },
): Promise<Course> {
  return apiRequest<Course>('/api/courses', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function createStaffAccount(
  payload: {
    staff_id: string;
    staff_name: string;
    email: string;
    password: string;
    role: StaffRole;
  },
): Promise<StaffAccount> {
  return apiRequest<StaffAccount>('/api/staff', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateStaffRole(
  staffId: string,
  payload: { role: StaffRole; reason_note?: string },
): Promise<StaffAccount> {
  return apiRequest<StaffAccount>(
    `/api/staff/${encodeURIComponent(staffId)}/role`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
  );
}
