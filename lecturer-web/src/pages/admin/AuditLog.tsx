import { useEffect, useState } from 'react';
import EmptyState from '../../components/EmptyState';
import ErrorBanner from '../../components/ErrorBanner';
import StatusBadge from '../../components/StatusBadge';
import { useAuth } from '../../auth/AuthProvider';
import { listAuditLogs, type AuditLogEntry } from '../../services/auditService';

const FILTERS = ['ALL', 'KEY_REVOCATION', 'KEY_INVALIDATION_CLEARED', 'MANUAL_EXCEPTION'] as const;
type AuditFilter = typeof FILTERS[number];

export default function AuditLog() {
  const { hasPermission } = useAuth();
  const [filter, setFilter] = useState<AuditFilter>('ALL');
  const [entries, setEntries] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    if (!hasPermission('audit:view')) {
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);
    listAuditLogs({ event_type: filter === 'ALL' ? undefined : filter, limit: 100 })
      .then((result) => {
        if (active) setEntries(result.items);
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
  }, [filter, hasPermission]);

  if (!hasPermission('audit:view')) {
    return <EmptyState title="Audit logs unavailable" description="Permission required: audit:view." />;
  }

  const metadata = (value: unknown): string => {
    if (typeof value === 'string') return value;
    try {
      const serialized = JSON.stringify(value);
      return serialized ?? '—';
    } catch {
      return '—';
    }
  };

  return (
    <section className="pc-card min-w-0">
      <h2 className="text-lg font-semibold">Security audit logs</h2>
      <p className="mt-1 text-sm text-[#0009]">Read-only append-only audit trail.</p>
      <div className="mt-4 flex flex-wrap gap-2" aria-label="Audit log filters">
        {FILTERS.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setFilter(item)}
            aria-pressed={filter === item}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium ${filter === item ? 'border-[#0b57d0] bg-[#0b57d0] text-white' : 'border-[#d7d7d8] bg-white text-black'}`}
          >
            {item}
          </button>
        ))}
      </div>
      {error !== null && <div className="mt-4"><ErrorBanner error={error} /></div>}
      {loading ? (
        <p className="mt-5 text-sm text-[#0009]" role="status">Loading audit logs...</p>
      ) : entries.length === 0 ? (
        <div className="mt-5"><EmptyState title="No audit entries" description="No entries match this filter." /></div>
      ) : (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#d7d7d8] text-xs uppercase text-[#666666]">
                <th className="p-3">Created</th>
                <th className="p-3">Event</th>
                <th className="p-3">Actor</th>
                <th className="p-3">Outcome</th>
                <th className="p-3">Reason</th>
                <th className="p-3">Metadata</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => (
                <tr key={entry.id} className="border-b border-[#d7d7d8]">
                  <td className="p-3 whitespace-nowrap">{entry.created_at}</td>
                  <td className="p-3">{entry.event_type}</td>
                  <td className="p-3">{entry.actor_type}: {entry.actor_id}</td>
                  <td className="p-3"><StatusBadge status={entry.outcome} /></td>
                  <td className="p-3">{entry.reason_code ?? '—'}</td>
                  <td className="p-3 max-w-xs truncate" title={metadata(entry.metadata_json)}>{metadata(entry.metadata_json)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
