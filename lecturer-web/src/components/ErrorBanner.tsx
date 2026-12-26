import { ApiError } from '../services/apiClient';

interface ErrorBannerProps {
  error: unknown;
  title?: string;
}

export default function ErrorBanner({ error, title = 'Unable to complete request' }: ErrorBannerProps) {
  let message = 'An unexpected error occurred.';
  let status: number | undefined;

  if (error instanceof ApiError) {
    status = error.status;
    message = error.message || (status === 403 ? 'You do not have permission to perform this action.' : 'Request failed.');
  } else if (error instanceof Error) {
    message = error.message;
  } else if (typeof error === 'string' && error.length > 0) {
    message = error;
  }

  return (
    <div role="alert" className="rounded-xl border border-red-700 bg-red-50 px-4 py-3 text-red-800">
      <p className="text-sm font-semibold">{title}{status ? ` (${status})` : ''}</p>
      <p className="mt-1 text-sm">{message}</p>
    </div>
  );
}
