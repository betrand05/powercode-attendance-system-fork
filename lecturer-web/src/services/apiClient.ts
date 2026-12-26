const STAFF_JWT_STORAGE_KEY = 'powercode_staff_jwt';

interface ErrorPayload {
  code?: unknown;
  error?: unknown;
  message?: unknown;
  details?: unknown;
}

interface NestedErrorPayload {
  code?: unknown;
  message?: unknown;
  details?: unknown;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly details?: unknown;

  constructor(status: number, message: string, code?: string, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

function getBaseUrl(): string {
  const configured = import.meta.env.VITE_API_BASE_URL;
  return typeof configured === 'string' ? configured.replace(/\/+$/, '') : '';
}

function buildUrl(path: string): string {
  const baseUrl = getBaseUrl();
  if (baseUrl && baseUrl.endsWith('/api') && path.startsWith('/api')) {
    return `${baseUrl}${path.slice(4)}`;
  }
  return `${baseUrl}${path}`;
}

function readErrorPayload(value: unknown): ErrorPayload | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  return value as ErrorPayload;
}

function readNestedErrorPayload(value: unknown): NestedErrorPayload | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  return value as NestedErrorPayload;
}

function stringErrorValue(value: unknown): string | undefined {
  return typeof value === 'string' && value.length > 0 ? value : undefined;
}

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (!headers.has('Accept')) headers.set('Accept', 'application/json');
  if (init.body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let token: string | null = null;
  try {
    token = window.localStorage.getItem(STAFF_JWT_STORAGE_KEY);
  } catch {
    token = null;
  }
  if (token) headers.set('Authorization', `Bearer ${token}`);

  const response = await fetch(buildUrl(path), { ...init, headers });

  if (!response.ok) {
    const text = await response.text();
    let payload: unknown = undefined;
    if (text) {
      try {
        payload = JSON.parse(text) as unknown;
      } catch {
        payload = text;
      }
    }

    const errorPayload = readErrorPayload(payload);
    const nestedErrorPayload = readNestedErrorPayload(errorPayload?.error);
    const code = stringErrorValue(errorPayload?.code)
      ?? stringErrorValue(nestedErrorPayload?.code);
    let message = stringErrorValue(errorPayload?.message)
      ?? stringErrorValue(nestedErrorPayload?.message)
      ?? stringErrorValue(errorPayload?.error);

    if (response.status === 403) {
      message = '';
    } else if (!message) {
      message = typeof payload === 'string' ? payload : response.statusText || 'Request failed';
    }

    if (response.status === 401) {
      try {
        window.localStorage.removeItem(STAFF_JWT_STORAGE_KEY);
      } catch {
        // Storage may be unavailable.
      }
      window.dispatchEvent(new Event('powercode:auth-expired'));
    }

    throw new ApiError(
      response.status,
      message,
      code,
      errorPayload?.details ?? nestedErrorPayload?.details,
    );
  }

  if (response.status === 204) return undefined as T;
  const text = await response.text();
  if (!text) return undefined as T;
  return JSON.parse(text) as T;
}
