import { useEffect, useState, type FormEvent } from 'react';
import EmptyState from '../../components/EmptyState';
import ErrorBanner from '../../components/ErrorBanner';
import Toast from '../../components/Toast';
import { useAuth } from '../../auth/AuthProvider';
import {
  createCourse,
  createDepartment,
  createStaffAccount,
  listCourses,
  listDepartments,
  type Course,
  type Department,
  type StaffRole,
} from '../../services/userService';

type Tab = 'departments' | 'courses' | 'staff';

export default function UserManagement() {
  const { hasPermission } = useAuth();
  const [tab, setTab] = useState<Tab>('departments');
  const [departments, setDepartments] = useState<Department[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [deptName, setDeptName] = useState('');
  const [courseCode, setCourseCode] = useState('');
  const [courseName, setCourseName] = useState('');
  const [staffId, setStaffId] = useState('');
  const [staffName, setStaffName] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [password, setPassword] = useState('');
  const [staffRole, setStaffRole] = useState<StaffRole>('LECTURER');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!hasPermission('users:manage')) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    setError(null);
    Promise.all([listDepartments(), listCourses()])
      .then(([departmentItems, courseItems]) => {
        if (!active) return;
        setDepartments(departmentItems);
        setCourses(courseItems);
      })
      .catch((requestError: unknown) => {
        if (active) setError(requestError);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [hasPermission]);

  if (!hasPermission('users:manage')) {
    return <EmptyState title="User management unavailable" description="Permission required: users:manage." />;
  }

  const refreshAcademicSetup = async () => {
    setLoading(true);
    setError(null);
    try {
      const [departmentItems, courseItems] = await Promise.all([listDepartments(), listCourses()]);
      setDepartments(departmentItems);
      setCourses(courseItems);
    } catch (requestError) {
      setError(requestError);
    } finally {
      setLoading(false);
    }
  };

  const submitDepartment = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await createDepartment({ dept_name: deptName.trim() });
      setDeptName('');
      setToast('Department created.');
      await refreshAcademicSetup();
    } catch (requestError) {
      setError(requestError);
    } finally {
      setSubmitting(false);
    }
  };

  const submitCourse = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await createCourse({ course_code: courseCode.trim(), course_name: courseName.trim() });
      setCourseCode('');
      setCourseName('');
      setToast('Course created.');
      await refreshAcademicSetup();
    } catch (requestError) {
      setError(requestError);
    } finally {
      setSubmitting(false);
    }
  };

  const submitStaff = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await createStaffAccount({
        staff_id: staffId.trim(),
        staff_name: staffName.trim(),
        email: staffEmail.trim(),
        password,
        role: staffRole,
      });
      setStaffId('');
      setStaffName('');
      setStaffEmail('');
      setPassword('');
      setStaffRole('LECTURER');
      setToast('Staff account created.');
    } catch (requestError) {
      setError(requestError);
    } finally {
      setSubmitting(false);
    }
  };

  const tabs: Array<{ id: Tab; label: string }> = [
    { id: 'departments', label: 'Departments' },
    { id: 'courses', label: 'Courses' },
    { id: 'staff', label: 'Staff accounts' },
  ];

  return (
    <main className="min-h-screen bg-[#fafafa] p-4 sm:p-6">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-2xl font-semibold">User &amp; Academic Management</h1>
        <div className="mt-5 flex flex-wrap gap-2">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              aria-pressed={tab === item.id}
              className={`pc-nav-item ${tab === item.id ? 'pc-nav-item-active' : ''}`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {error !== null && <div className="mt-5"><ErrorBanner error={error} /></div>}

        {tab === 'departments' && (
          <section className="mt-5 grid gap-5 lg:grid-cols-2">
            <div className="pc-card">
              <h2 className="text-lg font-semibold">Departments</h2>
              {loading ? (
                <p className="mt-4 text-sm text-[#0009]" role="status">Loading departments...</p>
              ) : departments.length === 0 ? (
                <div className="mt-4"><EmptyState title="No departments" description="Create the first department." /></div>
              ) : (
                <ul className="mt-4 divide-y divide-[#d7d7d8]">
                  {departments.map((department) => (
                    <li key={department.id} className="py-3 text-sm">{department.dept_name}</li>
                  ))}
                </ul>
              )}
            </div>
            <form onSubmit={submitDepartment} className="pc-card space-y-4">
              <h2 className="text-lg font-semibold">Create department</h2>
              <label className="block text-sm font-medium">
                Department name
                <input className="pc-input mt-2" value={deptName} onChange={(event) => setDeptName(event.target.value)} required />
              </label>
              <button type="submit" className="pc-btn-primary" disabled={submitting}>Create department</button>
            </form>
          </section>
        )}

        {tab === 'courses' && (
          <section className="mt-5 grid gap-5 lg:grid-cols-2">
            <div className="pc-card">
              <h2 className="text-lg font-semibold">Courses</h2>
              {loading ? (
                <p className="mt-4 text-sm text-[#0009]" role="status">Loading courses...</p>
              ) : courses.length === 0 ? (
                <div className="mt-4"><EmptyState title="No courses" description="Create the first course." /></div>
              ) : (
                <ul className="mt-4 divide-y divide-[#d7d7d8]">
                  {courses.map((course) => (
                    <li key={course.id} className="py-3 text-sm">
                      <span className="font-medium">{course.course_code}</span> — {course.course_name}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <form onSubmit={submitCourse} className="pc-card space-y-4">
              <h2 className="text-lg font-semibold">Create course</h2>
              <label className="block text-sm font-medium">
                Course code
                <input className="pc-input mt-2" value={courseCode} onChange={(event) => setCourseCode(event.target.value)} required />
              </label>
              <label className="block text-sm font-medium">
                Course name
                <input className="pc-input mt-2" value={courseName} onChange={(event) => setCourseName(event.target.value)} required />
              </label>
              <button type="submit" className="pc-btn-primary" disabled={submitting}>Create course</button>
            </form>
          </section>
        )}

        {tab === 'staff' && (
          <form onSubmit={submitStaff} className="pc-card mt-5 max-w-2xl space-y-4">
            <h2 className="text-lg font-semibold">Create staff account</h2>
            <label className="block text-sm font-medium">Staff ID<input className="pc-input mt-2" value={staffId} onChange={(event) => setStaffId(event.target.value)} required /></label>
            <label className="block text-sm font-medium">Staff name<input className="pc-input mt-2" value={staffName} onChange={(event) => setStaffName(event.target.value)} required /></label>
            <label className="block text-sm font-medium">Email<input type="email" className="pc-input mt-2" value={staffEmail} onChange={(event) => setStaffEmail(event.target.value)} required /></label>
            <label className="block text-sm font-medium">Password<input type="password" className="pc-input mt-2" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
            <label className="block text-sm font-medium">
              Role
              <select className="pc-input mt-2" value={staffRole} onChange={(event) => setStaffRole(event.target.value as StaffRole)}>
                <option value="LECTURER">LECTURER</option>
                <option value="ADMIN">ADMIN</option>
                <option value="SUPER_ADMIN">SUPER_ADMIN</option>
              </select>
            </label>
            <button type="submit" className="pc-btn-primary" disabled={submitting}>{submitting ? 'Creating...' : 'Create staff account'}</button>
          </form>
        )}
      </div>
      <Toast message={toast} onClose={() => setToast(null)} />
    </main>
  );
}
