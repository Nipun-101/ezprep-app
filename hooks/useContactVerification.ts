'use client';

import { useState } from 'react';
import axios from 'axios';
import { verifyMyContact } from '@/lib/api/contact';
import { apiErrorMessage } from '@/lib/api/errors';
import type { ApiUserProfile } from '@/lib/api/users';
import {
  isOtpCancelled,
  openOtpWidget,
  otpErrorMessage,
  type OtpChannel,
} from '@/lib/msg91/otpWidget';

type Status = 'idle' | 'opening' | 'saving';

/** Widget popup, then the API call that attaches what was verified. */
export function useContactVerification(
  channel: OtpChannel,
  onVerified: (profile: ApiUserProfile) => void,
) {
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<string | null>(null);
  /** A verified token the API has not accepted yet, kept for a retry. */
  const [retryToken, setRetryToken] = useState<string | null>(null);

  const save = async (accessToken: string) => {
    setStatus('saving');
    setError(null);
    setRetryToken(null);
    try {
      onVerified(await verifyMyContact(channel, accessToken));
    } catch (err) {
      const code = axios.isAxiosError(err) ? err.response?.status : undefined;
      // Network or server trouble: no need to ask for another OTP.
      if (code === undefined || code >= 500) setRetryToken(accessToken);
      setError(apiErrorMessage(err, 'Verification failed. Please try again.'));
    } finally {
      setStatus('idle');
    }
  };

  const start = async (identifier?: string) => {
    setStatus('opening');
    setError(null);
    setRetryToken(null);
    try {
      await openOtpWidget({
        channel,
        identifier,
        onToken: (token) => void save(token),
        onError: (err) =>
          setError(isOtpCancelled(err) ? null : otpErrorMessage(err)),
      });
    } catch {
      setError(
        'We could not open verification. Check your connection and try again.',
      );
    } finally {
      setStatus((current) => (current === 'opening' ? 'idle' : current));
    }
  };

  return {
    status,
    error,
    start,
    retry: retryToken ? () => void save(retryToken) : undefined,
  };
}
