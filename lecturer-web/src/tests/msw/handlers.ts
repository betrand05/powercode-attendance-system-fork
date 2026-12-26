import { http, HttpResponse } from 'msw';

export const auditEntries = [
  {
    id: 'audit-1',
    actor_id: 'staff-1',
    actor_type: 'STAFF',
    device_id: 'device-1',
    event_type: 'KEY_REVOCATION',
    outcome: 'SUCCESS',
    reason_code: 'lost',
    metadata_json: {},
    created_at: '2026-12-26T12:00:00Z',
  },
];

export const handlers = [
  http.post('/api/auth/staff/login', async ({ request }) => {
    const body = await request.json() as { username?: string; identifier?: string };
    if (body.username === 'student' || body.identifier === 'student') {
      return HttpResponse.json({ error: { code: 'STUDENT_CHANNEL_FORBIDDEN', message: 'Staff login channel only' } }, { status: 403 });
    }
    return HttpResponse.json({ token: 'staff-token' });
  }),
  http.get('/api/biometric/devices/matricule/:matricule', () =>
    HttpResponse.json({
      id: 'device-1',
      matricule_number: 'LMUI-26-0001',
      fullname: 'Test Student',
      platform: 'ANDROID',
      key_id: 'key-1',
      security_level: 'BIOMETRIC_STRONG',
      status: 'ACTIVE',
      created_at: '2026-12-26T12:00:00Z',
      revoked_at: null,
    }),
  ),
  http.delete('/api/biometric/devices/:id', () => HttpResponse.json({
    id: 'device-1',
    matricule_number: 'LMUI-26-0001',
    fullname: 'Test Student',
    platform: 'ANDROID',
    key_id: 'key-1',
    security_level: 'BIOMETRIC_STRONG',
    status: 'REVOKED',
    created_at: '2026-12-26T12:00:00Z',
    revoked_at: '2026-12-26T12:10:00Z',
  })),
  http.post('/api/attendance/manual-exception', () => HttpResponse.json({
    id: 'attendance-1',
    matricule_number: 'LMUI-26-0001',
    session_code: 'SESSION-1',
    reason_note: 'UNSUPPORTED device after ID check',
  }, { status: 201 })),
  http.get('/api/audit', () => HttpResponse.json({ items: auditEntries, total: auditEntries.length })),
  http.get('/api/departments', () => HttpResponse.json([{ id: 'dept-1', dept_name: 'Computer Science' }])),
  http.post('/api/departments', () => HttpResponse.json({ id: 'dept-2', dept_name: 'Engineering' }, { status: 201 })),
  http.get('/api/courses', () => HttpResponse.json([{ id: 'course-1', course_code: 'CSE101', course_name: 'Programming' }])),
  http.post('/api/courses', () => HttpResponse.json({ id: 'course-2', course_code: 'CSE102', course_name: 'Databases' }, { status: 201 })),
  http.post('/api/staff', () => HttpResponse.json({
    staff_id: 'staff-2',
    staff_name: 'New Staff',
    email: 'staff@example.com',
    role: 'LECTURER',
  }, { status: 201 })),
  http.patch('/api/staff/:staffId/role', () => HttpResponse.json({
    staff_id: 'staff-2',
    staff_name: 'New Staff',
    email: 'staff@example.com',
    role: 'ADMIN',
  })),
  http.get('/api/sessions', () => HttpResponse.json({
    items: [{
      id: 'session-1',
      department_name: 'Computer Science',
      course_code: 'CSE101',
      course_name: 'Programming',
      status: 'OPEN',
      created_at: '2026-12-26T12:00:00Z',
    }],
  })),
];
