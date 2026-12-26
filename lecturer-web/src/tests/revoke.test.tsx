import { fireEvent, screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { server } from './msw/server';
import { renderWithApp } from './testUtils';

describe('device revoke flow', () => {
  it('opens confirmation, deletes exactly once, and shows success', async () => {
    let deletes = 0;
    server.use(http.delete('/api/biometric/devices/:id', ({ params }) => {
      deletes += 1;
      expect(params.id).toBe('device-1');
      return HttpResponse.json({ id: 'device-1', matricule_number: 'LMUI-26-0001', fullname: 'Test Student', platform: 'ANDROID', key_id: 'key-1', security_level: 'BIOMETRIC_STRONG', status: 'REVOKED', created_at: '2026-12-26T12:00:00Z', revoked_at: '2026-12-26T12:10:00Z' });
    }));

    renderWithApp({ initialEntries: ['/admin/devices'], role: 'ADMIN' });
    fireEvent.change(await screen.findByPlaceholderText('Student matricule number'), { target: { value: 'LMUI-26-0001' } });
    fireEvent.click(screen.getByRole('button', { name: 'Lookup' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Revoke Lost/Stolen Device' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Revocation reason'), { target: { value: 'Lost device' } });
    fireEvent.click(screen.getByRole('button', { name: 'Revoke device' }));

    await waitFor(() => expect(deletes).toBe(1));
    expect(await screen.findByText('Device revoked.')).toBeInTheDocument();
  });

  it('renders 403 errors without logging out', async () => {
    server.use(http.delete('/api/biometric/devices/:id', () =>
      HttpResponse.json({ error: { code: 'FORBIDDEN', message: 'Forbidden' } }, { status: 403 }),
    ));
    renderWithApp({ initialEntries: ['/admin/devices'], role: 'ADMIN' });
    fireEvent.change(await screen.findByPlaceholderText('Student matricule number'), { target: { value: 'LMUI-26-0001' } });
    fireEvent.click(screen.getByRole('button', { name: 'Lookup' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Revoke Lost/Stolen Device' }));
    fireEvent.change(screen.getByLabelText('Revocation reason'), { target: { value: 'Lost device' } });
    fireEvent.click(screen.getByRole('button', { name: 'Revoke device' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/403|Forbidden|permission/i);
    expect(localStorage.getItem('powercode_staff_jwt')).not.toBeNull();
  });
});
