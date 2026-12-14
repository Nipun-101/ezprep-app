import type { OtpChannel } from '@/lib/msg91/otpWidget';
import apiClient from './client';
import type { ApiUserProfile } from './users';

const VERIFY_PATHS: Record<OtpChannel, string> = {
  mobile: '/api/v1/users/me/phone/verify',
  email: '/api/v1/users/me/email/verify',
};

/**
 * Attach a proven phone number or email. Only the widget's access token is
 * sent: the API reads the value from MSG91.
 */
export async function verifyMyContact(
  channel: OtpChannel,
  accessToken: string,
): Promise<ApiUserProfile> {
  const response = await apiClient.post<{ data: ApiUserProfile }>(
    VERIFY_PATHS[channel],
    { accessToken },
  );
  return response.data.data;
}
