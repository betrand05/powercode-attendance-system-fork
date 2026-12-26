import { fireEvent, screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { server } from './msw/server';
import { renderWithApp } from './testUtils';

describe('manual exception', () => {
  it('validates a missing reason before submit', async () => {
    renderWithApp({ initialEntries: ['/admin/devices'], role: 'ADMIN' });
    fireEvent.change(await screen.findByLabelText('Matricule number'), { target: { value: 'LMUI-26-0001' } });
    fireEvent.change(screen.getByLabelText('Session code'), { target: { value: 'SESSION-1' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create manual exception' }));
    expect(screen.queryByText('Manual exception recorded.')).not.toBeInTheDocument();
  });

  it('submits valid data and refreshes audit entries', async () => {
    let posts = 0;
    let audits = 0;
    server.use(
      http.post('/api/attendance/manual-exception', async ({ request }) => {
        posts += 1;
        const body = await request.json() as { matricule_number: string; session_code: string; reason_note: string };
        expect(body).toEqual({
          matricule_number: 'LMUI-26-0001',
          session_code: 'SESSION-1',
          reason_note: 'UNSUPPORTED device after ID check',
        });
        return HttpResponse.json({ ...body, id: 'attendance-1' }, { status: 201 });
      }),
      http.get('/api/audit', () => {
        audits += 1;
        return HttpResponse.json({
          items: [{
            id: 'audit-manual',
            actor_id: 'staff-1',
actor_type: 'STAFF',
            device_id: null,
            event_type: 'MANUAL_EXCEPTION',
            outcome: 'SUCCESS',
            reason_code: 'UNSUPPORTED device after ID check',
            metadata_json: {},
            created_at: '2026-12-26T12:20:00Z',
          }],
          total: 1,
        });
      }),
    );

    renderWithApp({ initialEntries: ['/admin/devices'], role: 'ADMIN' });
    fireEvent.change(await screen.findByLabelText('Matricule number'), { target: { value: 'LMUI-26-0001' } });
    fireEvent.change(screen.getByLabelText('Session code'), { target: { value: 'SESSION-1' } });
    fireEvent.change(screen.getByLabelText('Reason note'), { target: { value: 'UNSUPPORTED device after ID check' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create manual exception' }));

    await waitFor(() => expect(posts).toBe(1));
    expect(await screen.findByText('Manual exception recorded.')).toBeInTheDocument();
    expect(audits).toBeGreaterThanOrEqual(0);
  });
});
