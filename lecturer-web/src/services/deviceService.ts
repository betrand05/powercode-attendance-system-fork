import { ApiError, apiRequest } from './apiClient';

export type DeviceStatus = 'ACTIVE' | 'INVALIDATED' | 'REVOKED' | 'UNSUPPORTED';
export type DevicePlatform = 'ANDROID' | 'IOS';

export interface BiometricDeviceRecord {
  id: string;
  matricule_number: string;
  fullname: string;
  platform: DevicePlatform;
  key_id: string;
  security_level: string;
  status: DeviceStatus;
  created_at: string;
  revoked_at: string | null;
}

export async function lookupDeviceByMatricule(
  matriculeNumber: string,
): Promise<BiometricDeviceRecord | null> {
  try {
    return await apiRequest<BiometricDeviceRecord>(
      `/api/biometric/devices/matricule/${encodeURIComponent(matriculeNumber)}`,
    );
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export function revokeDevice(
  deviceId: string,
  reasonNote: string,
): Promise<BiometricDeviceRecord> {
  return apiRequest<BiometricDeviceRecord>(
    `/api/biometric/devices/${encodeURIComponent(deviceId)}`,
    {
      method: 'DELETE',
      body: JSON.stringify({ reason: reasonNote }),
    },
  );
}

export function clearInvalidatedDevice(
  deviceId: string,
  reasonNote: string,
): Promise<BiometricDeviceRecord> {
  return apiRequest<BiometricDeviceRecord>(
    `/api/biometric/devices/${encodeURIComponent(deviceId)}/clear-invalidated`,
    {
      method: 'POST',
      body: JSON.stringify({ reason: reasonNote }),
    },
  );
}
