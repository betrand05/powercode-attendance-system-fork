import { apiRequest } from './apiClient';

export interface ManualExceptionPayload {
  matricule_number: string;
  session_code: string;
  reason_note: string;
}

export interface ManualExceptionResponse {
  id: string;
  matricule_number: string;
  session_code: string;
  reason_note: string;
}

export interface ReviewDecisionPayload {
  decision: 'PRESENT' | 'REJECTED';
  reason_note: string;
}

export function createManualException(
  payload: ManualExceptionPayload,
): Promise<ManualExceptionResponse> {
  return apiRequest<ManualExceptionResponse>('/api/attendance/manual-exception', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function submitAttendanceReview(
  recordId: string,
  payload: ReviewDecisionPayload,
): Promise<unknown> {
  return apiRequest<unknown>(
    `/api/attendance/${encodeURIComponent(recordId)}/review`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
  );
}
