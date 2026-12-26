import { useEffect, useId, useState } from 'react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  destructive?: boolean;
  reasonRequired?: boolean;
  reasonOptional?: boolean;
  reasonLabel?: string;
  onConfirm: (reason: string) => void | Promise<void>;
  onCancel: () => void;
}

export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  destructive = false,
  reasonRequired = false,
  reasonOptional = false,
  reasonLabel = 'Reason note',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const titleId = useId();
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) setReason('');
  }, [open]);

  if (!open) return null;

  const submitConfirm = async () => {
    if (reasonRequired && reason.trim().length === 0) return;
    setSubmitting(true);
    try {
      await onConfirm(reason.trim());
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="presentation">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="w-full max-w-md rounded-2xl border border-[#d7d7d8] bg-white p-6 shadow-xl"
      >
        <h2 id={titleId} className="text-lg font-semibold text-black">
          {title}
        </h2>
        <p className="mt-2 text-sm text-[#0009]">{description}</p>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void submitConfirm();
          }}
          className="mt-5"
        >
          {(reasonRequired || reasonOptional) && (
            <label className="block text-sm font-medium">
              {reasonLabel}
              <textarea
                className="pc-input mt-2 min-h-24 resize-y"
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                required={reasonRequired}
              />
            </label>
          )}
          <div className="mt-6 flex justify-end gap-3">
            <button type="button" onClick={onCancel} className="pc-btn-primary bg-white text-black">
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || (reasonRequired && reason.trim().length === 0)}
              className={destructive ? 'pc-btn-danger' : 'pc-btn-primary'}
            >
              {submitting ? 'Working...' : confirmLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
