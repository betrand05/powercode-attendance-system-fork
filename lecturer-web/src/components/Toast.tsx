import { useEffect } from 'react';

interface ToastProps {
  message: string | null;
  onClose: () => void;
}

export default function Toast({ message, onClose }: ToastProps) {
  useEffect(() => {
    if (!message) return;
    const timeout = window.setTimeout(onClose, 4000);
    return () => window.clearTimeout(timeout);
  }, [message, onClose]);

  if (!message) return null;

  return (
    <div
      role="status"
      className="fixed bottom-5 right-5 z-50 max-w-sm rounded-xl bg-[#0b57d0] px-4 py-3 text-sm font-medium text-white shadow-lg"
    >
      <div className="flex items-center gap-4">
        <span>{message}</span>
        <button type="button" onClick={onClose} aria-label="Dismiss notification" className="font-bold">
          ×
        </button>
      </div>
    </div>
  );
}
