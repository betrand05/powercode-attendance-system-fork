import { apiRequest } from './apiClient';

export type AuditActorType = 'STUDENT' | 'STAFF';

export interface AuditLogEntry {
  id: string;
  actor_id: string;
  actor_type: AuditActorType;
  device_id: string | null;
  event_type: string;
  outcome: string;
  reason_code: string | null;
  metadata_json: unknown;
  created_at: string;
}

export interface AuditLogListParams {
  event_type?: string;
  actor_id?: string;
  limit?: number;
  offset?: number;
}

export function listAuditLogs(
  params: AuditLogListParams = {},
): Promise<{ items: AuditLogEntry[]; total: number }> {
  const searchParams = new URLSearchParams();
  if (params.event_type !== undefined) searchParams.set('event_type', params.event_type);
  if (params.actor_id !== undefined) searchParams.set('actor_id', params.actor_id);
  if (params.limit !== undefined) searchParams.set('limit', String(params.limit));
  if (params.offset !== undefined) searchParams.set('offset', String(params.offset));

  const query = searchParams.toString();
  return apiRequest<{ items: AuditLogEntry[]; total: number }>(
    `/api/audit${query ? `?${query}` : ''}`,
  );
}
