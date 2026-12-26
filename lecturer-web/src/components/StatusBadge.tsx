interface StatusBadgeProps {
  status: string;
  type?: 'device' | 'attendance' | 'audit';
}

export default function StatusBadge({ status, type = 'audit' }: StatusBadgeProps) {
  const normalized = status.toUpperCase();
  let classes = 'border-[#d7d7d8] bg-[#f5f5f5] text-[#0009]';

  if (['ACTIVE', 'PRESENT', 'SUCCESS'].includes(normalized)) {
    classes = 'border-emerald-700 bg-emerald-50 text-emerald-800';
  } else if (['INVALIDATED', 'REVIEW_REQUIRED', 'WARNING'].includes(normalized)) {
    classes = 'border-amber-700 bg-amber-50 text-amber-800';
  } else if (['REVOKED', 'REJECTED', 'FAILED', 'FAILURE'].includes(normalized)) {
    classes = 'border-red-700 bg-red-50 text-red-800';
  } else if (normalized === 'UNSUPPORTED') {
    classes = 'border-[#666666] bg-white text-[#666666]';
  }

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${classes}`}
      title={type === 'audit' ? 'Audit outcome' : `${type} status`}
    >
      {normalized.replaceAll('_', ' ')}
    </span>
  );
}
