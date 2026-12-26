import { useState, type FormEvent } from 'react';
import ConfirmDialog from '../../components/ConfirmDialog';
import EmptyState from '../../components/EmptyState';
import ErrorBanner from '../../components/ErrorBanner';
import Toast from '../../components/Toast';
import { useAuth } from '../../auth/AuthProvider';
import { updateStaffRole, type StaffRole } from '../../services/userService';

export default function RoleAssignment() {
  const { hasPermission } = useAuth();
  const [staffId, setStaffId] = useState('');
  const [role, setRole] = useState<StaffRole>('LECTURER');
  const [reason, setReason] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [toast, setToast] = useState<string | null>(null);

  if (!hasPermission('roles:assign')) {
    return <EmptyState title="Role assignment unavailable" description="Permission required: roles:assign." />;
  }

  const prepareChange = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setConfirmOpen(true);
  };

  const commitChange = async (confirmedReason: string) => {
    setError(null);
    try {
      await updateStaffRole(staffId.trim(), {
        role,
        reason_note: confirmedReason || reason.trim() || undefined,
      });
      setConfirmOpen(false);
      setReason('');
      setToast(`Role updated for ${staffId.trim()}.`);
      // React Query applications can subscribe to this event to invalidate staff/audit queries.
      window.dispatchEvent(new Event('powercode:invalidate-staff-audit'));
    } catch (requestError) {
      setError(requestError);
    }
  };

  return (
    <main className="min-h-screen bg-[#fafafa] p-4 sm:p-6">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-2xl font-semibold">Role assignment</h1>
        {error !== null && <div className="mt-5"><ErrorBanner error={error} /></div>}
        <form onSubmit={prepareChange} className="pc-card mt-5 space-y-4">
          <label className="block text-sm font-medium">
            Staff ID
            <input className="pc-input mt-2" value={staffId} onChange={(event) => setStaffId(event.target.value)} required />
          </label>
          <label className="block text-sm font-medium">
            Assigned role
            <select className="pc-input mt-2" value={role} onChange={(event) => setRole(event.target.value as StaffRole)}>
              <option value="LECTURER">LECTURER</option>
              <option value="ADMIN">ADMIN</option>
              <option value="SUPER_ADMIN">SUPER_ADMIN</option>
            </select>
          </label>
          <label className="block text-sm font-medium">
            Reason note (optional)
            <textarea className="pc-input mt-2 min-h-24" value={reason} onChange={(event) => setReason(event.target.value)} />
          </label>
          <button type="submit" className="pc-btn-primary">Review role change</button>
        </form>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Confirm role change"
        description={`Change ${staffId || 'the staff member'} to ${role}?`}
        confirmLabel="Confirm role change"
        reasonOptional
        reasonLabel="Confirmation reason note"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={commitChange}
      />
      <Toast message={toast} onClose={() => setToast(null)} />
    </main>
  );
}
