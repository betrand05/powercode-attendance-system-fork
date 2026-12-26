import { render, screen } from '@testing-library/react';
import StatusBadge from '../components/StatusBadge';

describe('device status badges', () => {
  it.each(['ACTIVE', 'INVALIDATED', 'REVOKED', 'UNSUPPORTED'])(
    'renders %s accurately',
    (status) => {
      render(<StatusBadge status={status} type="device" />);
      expect(screen.getByText(status.replaceAll('_', ' '))).toBeInTheDocument();
    },
  );

  it('never renders raw biometric or private-key fields', () => {
    const { container } = render(
      <StatusBadge status="ACTIVE" type="device" />,
    );
    expect(container).not.toHaveTextContent(/biometric image|embedding|private[_ -]?key/i);
  });
});
