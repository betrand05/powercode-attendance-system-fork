import { fireEvent, screen, waitFor } from '@testing-library/react';
import { makeStaffToken, renderWithApp } from './testUtils';

describe('admin route guards', () => {
  it('blocks LECTURER from devices', async () => {
    renderWithApp({ initialEntries: ['/admin/devices'], role: 'LECTURER' });
    expect(await screen.findByRole('heading', { name: 'Unauthorized' })).toBeInTheDocument();
  });

  it('blocks plain ADMIN from super-admin user and role routes', async () => {
    const users = renderWithApp({ initialEntries: ['/admin/users'], role: 'ADMIN' });
    expect(await screen.findByRole('heading', { name: 'Unauthorized' })).toBeInTheDocument();
    users.unmount();

    renderWithApp({ initialEntries: ['/admin/roles'], role: 'ADMIN' });
    expect(await screen.findByRole('heading', { name: 'Unauthorized' })).toBeInTheDocument();
  });

  it('allows SUPER_ADMIN to access all protected console routes', async () => {
    for (const route of ['/admin/devices', '/admin/users', '/admin/roles', '/admin/sessions']) {
      const view = renderWithApp({ initialEntries: [route], role: 'SUPER_ADMIN' });
      await waitFor(() => expect(document.body.textContent).not.toContain('Unauthorized'));
      view.unmount();
    }
  });

  it('clears expired and malformed JWTs and redirects to login', async () => {
    localStorage.setItem('powercode_staff_jwt', makeStaffToken('ADMIN', true));
    renderWithApp({ initialEntries: ['/admin/devices'], token: makeStaffToken('ADMIN', true) });
    await waitFor(() => expect(screen.queryByRole('heading', { name: 'Administrator Device & Audit Console' })).not.toBeInTheDocument());
    expect(localStorage.getItem('powercode_staff_jwt')).toBeNull();

    localStorage.setItem('powercode_staff_jwt', 'malformed');
    const malformed = renderWithApp({ initialEntries: ['/admin/devices'], token: 'malformed' });
    await waitFor(() => expect(screen.queryByRole('heading', { name: 'Administrator Device & Audit Console' })).not.toBeInTheDocument());
    expect(localStorage.getItem('powercode_staff_jwt')).toBeNull();
    malformed.unmount();
  });

  it('shows the channel guard for student login and never reaches dashboard', async () => {
    renderWithApp({ initialEntries: ['/login'], studentLogin: true });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByText('Staff login channel only')).toBeInTheDocument();
    expect(screen.queryByText(/Administrator Device & Audit Console/)).not.toBeInTheDocument();
  });
});
