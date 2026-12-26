import { screen } from '@testing-library/react';
import { renderWithApp } from './testUtils';

describe('audit log', () => {
  it('shows read-only action entries and no edit/delete controls', async () => {
    renderWithApp({ initialEntries: ['/admin/devices'], role: 'ADMIN' });
    expect(await screen.findByText('Security audit logs')).toBeInTheDocument();
    expect((await screen.findAllByText('KEY_REVOCATION')).length).toBeGreaterThan(0);
    expect(screen.queryByRole('button', { name: /edit|delete/i })).not.toBeInTheDocument();
  });
});
