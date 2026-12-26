import { useState } from 'react';
import ConfirmDialog from '../../components/ConfirmDialog';
import StatusBadge from '../../components/StatusBadge';
import { useAuth } from '../../auth/AuthProvider';
import type { BiometricDeviceRecord } from '../../services/deviceService';

interface DeviceDetailProps {
  device: BiometricDeviceRecord | null;
  onRevoke: (deviceId: string, reasonNote: string) => Promise<void>;
  onClearInvalidated: (deviceId: string, reasonNote: string) => Promise<void>;
}

export default function DeviceDetail({
  device,
  onRevoke,
  onClearInvalidated,
}: DeviceDetailProps) {
  const { hasPermission } = useAuth();
  const [action, setAction] = useState<'revoke' | 'clear' | null>(null);

  if (!device) return null;

  const fields: Array<[string, string]> = [
    ['Matricule number', device.matricule_number],
    ['Full name', device.fullname],
    ['Platform', device.platform],
    ['Key ID', device.key_id],
    ['Security level', device.security_level],
    ['Created at', device.created_at],
    ['Revoked at', device.revoked_at ?? '—'],
  ];

  return (
    <section className="pc-card">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold">Device details</h2>
          <p className="mt-1 text-sm text-[#0009]">Read-only biometric device metadata</p>
        </div>
        <StatusBadge status={device.status} type="device" />
      </div>

      <dl className="mt-5 grid gap-3 sm:grid-cols-2">
        {fields.map(([label, value]) => (
          <div key={label} className="rounded-xl bg-[#fafafa] p-3">
            <dt className="text-xs font-medium uppercase text-[#666666]">{label}</dt>
            <dd className="mt-1 break-all text-sm text-black">{value}</dd>
          </div>
        ))}
      </dl>

      {hasPermission('devices:revoke') && (
        <div className="mt-5 flex flex-wrap gap-3">
          <button type="button" className="pc-btn-danger" onClick={() => setAction('revoke')}>
            Revoke Lost/Stolen Device
          </button>
          {device.status === 'INVALIDATED' && (
            <button type="button" className="pc-btn-primary" onClick={() => setAction('clear')}>
              Clear Invalidated Key
            </button>
          )}
        </div>
      )}

      <ConfirmDialog
        open={action === 'revoke'}
        title="Revoke device"
        description="This action revokes the selected device binding."
        confirmLabel="Revoke device"
        destructive
        reasonRequired
        reasonLabel="Revocation reason"
        onCancel={() => setAction(null)}
        onConfirm={async (reason) => {
          await onRevoke(device.id, reason);
          setAction(null);
        }}
      />
      <ConfirmDialog
        open={action === 'clear'}
        title="Clear invalidated key"
        description="Clear the invalidated state for this device key."
        confirmLabel="Clear invalidated key"
        reasonRequired
        reasonLabel="Clearance reason"
        onCancel={() => setAction(null)}
        onConfirm={async (reason) => {
          await onClearInvalidated(device.id, reason);
          setAction(null);
        }}
      />
    </section>
  );
}
