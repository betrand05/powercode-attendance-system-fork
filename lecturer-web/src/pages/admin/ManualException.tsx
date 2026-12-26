import { useState, type FormEvent } from 'react';
import EmptyState from '../../components/EmptyState';
import ErrorBanner from '../../components/ErrorBanner';
import { useAuth } from '../../auth/AuthProvider';
import { createManualException } from '../../services/reviewService';

interface ManualExceptionProps {
  onSuccess?: (message: string) => void;
}

export default function ManualException({ onSuccess }: ManualExceptionProps) {
  const { hasPermission } = useAuth();
  const [matriculeNumber, setMatriculeNumber] = useState('');
  const [sessionCode, setSessionCode] = useState('');
  const [reasonNote, setReasonNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<unknown>(null);

  if (!hasPermission('attendance:manual-exception')) {
    return <EmptyState title="Manual exception unavailable" description="Permission required: attendance:manual-exception." />;
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!reasonNote.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      await createManualException({
        matricule_number: matriculeNumber.trim(),
        session_code: sessionCode.trim(),
        reason_note: reasonNote.trim(),
      });
      setMatriculeNumber('');
      setSessionCode('');
      setReasonNote('');
      onSuccess?.('Manual exception recorded.');
    } catch (requestError) {
      setError(requestError);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="pc-card">
      <h2 className="text-lg font-semibold">Manual exception</h2>
      <p className="mt-1 text-sm text-[#0009]">Record attendance after an in-person university ID check.</p>
      {error !== null && <div className="mt-4"><ErrorBanner error={error} /></div>}
      <form onSubmit={submit} className="mt-5 space-y-4">
        <label className="block text-sm font-medium">
          Matricule number
          <input className="pc-input mt-2" value={matriculeNumber} onChange={(event) => setMatriculeNumber(event.target.value)} required />
        </label>
        <label className="block text-sm font-medium">
          Session code
          <input className="pc-input mt-2" value={sessionCode} onChange={(event) => setSessionCode(event.target.value)} required />
        </label>
        <label className="block text-sm font-medium">
          Reason note
          <textarea
            className="pc-input mt-2 min-h-28 resize-y"
            value={reasonNote}
            onChange={(event) => setReasonNote(event.target.value)}
            required
            placeholder="e.g. UNSUPPORTED device after ID check"
          />
        </label>
        <button type="submit" className="pc-btn-primary" disabled={submitting || !reasonNote.trim()}>
          {submitting ? 'Submitting...' : 'Create manual exception'}
        </button>
      </form>
    </section>
  );
}
