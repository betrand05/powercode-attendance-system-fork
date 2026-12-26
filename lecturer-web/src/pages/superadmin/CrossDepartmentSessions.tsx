import { useEffect, useMemo, useState } from 'react';
import EmptyState from '../../components/EmptyState';
import ErrorBanner from '../../components/ErrorBanner';
import StatusBadge from '../../components/StatusBadge';
import { useAuth } from '../../auth/AuthProvider';
import { apiRequest } from '../../services/apiClient';
import { listDepartments, type Department } from '../../services/userService';

interface AttendanceSession {
  id: string;
  department_id?: string;
  department_name?: string;
  dept_name?: string;
  course_code?: string;
  course_name?: string;
  status?: string;
  created_at?: string;
}

interface SessionListResponse {
  items?: AttendanceSession[];
}

function isSession(value: unknown): value is AttendanceSession {
  return typeof value === 'object' && value !== null && typeof (value as { id?: unknown }).id === 'string';
}

export default function CrossDepartmentSessions() {
  const { hasPermission } = useAuth();
  const [sessions, setSessions] = useState<AttendanceSession[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    if (!hasPermission('sessions:view-all')) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    setError(null);
    Promise.all([
      apiRequest<unknown>('/api/sessions'),
      listDepartments(),
    ])
      .then(([sessionData, departmentItems]) => {
        if (!active) return;
        let items: AttendanceSession[] = [];
        if (Array.isArray(sessionData)) {
          items = sessionData.filter(isSession);
        } else if (typeof sessionData === 'object' && sessionData !== null) {
          const response = sessionData as SessionListResponse;
          if (Array.isArray(response.items)) items = response.items.filter(isSession);
        }
        setSessions(items);
        setDepartments(departmentItems);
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

  const filteredSessions = useMemo(() => sessions.filter((session) => {
    const department = session.department_name ?? session.dept_name ?? session.department_id ?? '';
    const departmentMatches = departmentFilter === 'ALL' || department === departmentFilter;
    const statusMatches = statusFilter === 'ALL' || (session.status ?? '').toUpperCase() === statusFilter;
    return departmentMatches && statusMatches;
  }), [departmentFilter, sessions, statusFilter]);

  if (!hasPermission('sessions:view-all')) {
    return <EmptyState title="Cross-department sessions unavailable" description="Permission required: sessions:view-all." />;
  }

  const statuses = Array.from(new Set(sessions.map((session) => (session.status ?? '').toUpperCase()).filter(Boolean)));

  return (
    <main className="min-h-screen bg-[#fafafa] p-4 sm:p-6">
      <div className="mx-auto max-w-7xl">
        <h1 className="text-2xl font-semibold">Cross-department attendance sessions</h1>
        <p className="mt-1 text-sm text-[#0009]">Read-only institutional session overview.</p>

        <div className="pc-card mt-5">
          <div className="flex flex-wrap gap-3">
            <label className="text-sm font-medium">
              Department
              <select className="pc-input mt-2" value={departmentFilter} onChange={(event) => setDepartmentFilter(event.target.value)}>
                <option value="ALL">All departments</option>
                {departments.map((department) => (
                  <option key={department.id} value={department.dept_name}>{department.dept_name}</option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium">
              Status
              <select className="pc-input mt-2" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                <option value="ALL">All statuses</option>
                {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
              </select>
            </label>
          </div>
        </div>

        {error !== null && <div className="mt-5"><ErrorBanner error={error} /></div>}
        {loading ? (
          <p className="mt-5 text-sm text-[#0009]" role="status">Loading sessions...</p>
        ) : filteredSessions.length === 0 ? (
          <div className="mt-5"><EmptyState title="No sessions found" description="No sessions match the selected filters." /></div>
        ) : (
          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredSessions.map((session) => {
              const department = session.department_name ?? session.dept_name ?? session.department_id ?? '—';
              return (
                <article key={session.id} className="pc-card">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="font-semibold">{session.course_code ?? 'Course'} — {session.course_name ?? 'Session'}</h2>
                      <p className="mt-1 text-sm text-[#0009]">{department}</p>
                    </div>
                    {session.status && <StatusBadge status={session.status} />}
                  </div>
                  {session.created_at && <p className="mt-3 text-xs text-[#666666]">{session.created_at}</p>}
                  <div className="mt-4 flex flex-wrap gap-3">
                    <a className="text-sm font-medium text-[#0b57d0] underline" href={`/sessions/${encodeURIComponent(session.id)}/history`}>
                      Session history
                    </a>
                    <a className="text-sm font-medium text-[#0b57d0] underline" href={`/sessions/${encodeURIComponent(session.id)}/export`}>
                      Export
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
