import { useEffect, useState, type FormEvent } from 'react';
import EmptyState from '../../components/EmptyState';
import ErrorBanner from '../../components/ErrorBanner';
import Toast from '../../components/Toast';
import { useAuth } from '../../auth/AuthProvider';
import {
  clearInvalidatedDevice,
  lookupDeviceByMatricule,
  revokeDevice,
  type BiometricDeviceRecord,
} from '../../services/deviceService';
import AuditLog from './AuditLog';
import DeviceDetail from './DeviceDetail';
import ManualException from './ManualException';

type AdminTab = 'devices' | 'manual' | 'audit';

export default function DeviceAdmin() {
  const { hasPermission } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>('devices');
  const [matricule, setMatricule] = useState('');
  const [device, setDevice] = useState<BiometricDeviceRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (activeTab === 'devices' && !hasPermission('devices:view')) {
      if (hasPermission('attendance:manual-exception')) setActiveTab('manual');
      else if (hasPermission('audit:view')) setActiveTab('audit');
    } else if (activeTab === 'manual' && !hasPermission('attendance:manual-exception')) {
      if (hasPermission('devices:view')) setActiveTab('devices');
      else if (hasPermission('audit:view')) setActiveTab('audit');
    } else if (activeTab === 'audit' && !hasPermission('audit:view')) {
      if (hasPermission('devices:view')) setActiveTab('devices');
      else if (hasPermission('attendance:manual-exception')) setActiveTab('manual');
    }
  }, [activeTab, hasPermission]);

  if (!hasPermission('devices:view') && !hasPermission('attendance:manual-exception') && !hasPermission('audit:view')) {
    return (
      <main className="min-h-screen bg-[#fafafa] p-6">
        <EmptyState title="Administrator console unavailable" description="No administrator permissions are assigned." />
      </main>
    );
  }

  const lookup = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setDevice(null);
    try {
      const result = await lookupDeviceByMatricule(matricule.trim());
      setDevice(result);
      if (!result) setToast('No device found for this matricule.');
    } catch (requestError) {
      setError(requestError);
    } finally {
      setLoading(false);
    }
  };

  const handleRevoke = async (deviceId: string, reasonNote: string) => {
    setError(null);
    try {
      const updated = await revokeDevice(deviceId, reasonNote);
      setDevice(updated);
      setToast('Device revoked.');
    } catch (requestError) {
      setError(requestError);
    }
  };

  const handleClear = async (deviceId: string, reasonNote: string) => {
    setError(null);
    try {
      const updated = await clearInvalidatedDevice(deviceId, reasonNote);
      setDevice(updated);
      setToast('Invalidated key cleared.');
    } catch (requestError) {
      setError(requestError);
    }
  };

  const tabs: Array<{ id: AdminTab; label: string }> = [
    ...(hasPermission('devices:view') ? [{ id: 'devices' as const, label: 'Devices & audit' }] : []),
    ...(hasPermission('attendance:manual-exception') ? [{ id: 'manual' as const, label: 'Manual exception' }] : []),
    ...(hasPermission('audit:view') ? [{ id: 'audit' as const, label: 'Audit logs' }] : []),
  ];

  return (
    <main className="min-h-screen bg-[#fafafa] p-4 sm:p-6">
      <div className="mx-auto max-w-7xl">
        <header className="mb-5">
          <h1 className="text-2xl font-semibold">Administrator Device &amp; Audit Console</h1>
          <p className="mt-1 text-sm text-[#0009]">Device lifecycle, manual exceptions, and read-only audit inspection.</p>
        </header>

        <nav className="mb-5 flex flex-wrap gap-2" aria-label="Administrator console sections">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              aria-current={activeTab === tab.id ? 'page' : undefined}
              className={`pc-nav-item ${activeTab === tab.id ? 'pc-nav-item-active' : ''}`}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        {error !== null && <div className="mb-5"><ErrorBanner error={error} /></div>}

        {activeTab === 'devices' && hasPermission('devices:view') && (
          <div className="grid gap-5 lg:grid-cols-2">
            <section className="pc-card">
              <h2 className="text-lg font-semibold">Find device</h2>
              <form onSubmit={lookup} className="mt-4 flex gap-3">
                <input
                  className="pc-input"
                  value={matricule}
                  onChange={(event) => setMatricule(event.target.value)}
                  placeholder="Student matricule number"
                  required
                />
                <button type="submit" className="pc-btn-primary shrink-0" disabled={loading}>
                  {loading ? 'Looking up...' : 'Lookup'}
                </button>
              </form>
              {loading && <p className="mt-4 text-sm text-[#0009]" role="status">Loading device...</p>}
              {!loading && device === null && matricule.trim().length > 0 && (
                <div className="mt-5"><EmptyState title="No device result" description="Search a matricule to view device metadata." /></div>
              )}
            </section>
            {device ? (
              <DeviceDetail device={device} onRevoke={handleRevoke} onClearInvalidated={handleClear} />
            ) : (
              <EmptyState title="Select a device" description="Enter a student matricule and run lookup." />
            )}
            {hasPermission('audit:view') && (
              <div className="lg:col-span-2"><AuditLog /></div>
            )}
            {hasPermission('attendance:manual-exception') && (
              <div className="lg:col-span-2"><ManualException onSuccess={setToast} /></div>
            )}
          </div>
        )}

        {activeTab === 'manual' && hasPermission('attendance:manual-exception') && (
          <div className="max-w-2xl"><ManualException onSuccess={setToast} /></div>
        )}

        {activeTab === 'audit' && hasPermission('audit:view') && <AuditLog />}
      </div>
      <Toast message={toast} onClose={() => setToast(null)} />
    </main>
  );
}
