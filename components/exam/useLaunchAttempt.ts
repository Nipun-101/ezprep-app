'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { startMockTestAttempt, resumeAttempt, StartAttemptData, ResumeAttemptData } from '@/lib/api/attempts';
import { cacheAttempt } from '@/lib/attempt-storage';
import { loadMathpix } from '@/components/attempt/MathpixBoundary';

export interface LaunchError {
  message: string;
  code?: string;
  testId?: string;
}

const ENTITLEMENT_REQUIRED = 'ENTITLEMENT_REQUIRED';
const ATTEMPT_EXPIRED = 'ATTEMPT_EXPIRED';
const ATTEMPT_NOT_RESUMABLE = 'ATTEMPT_NOT_RESUMABLE';

function readApiError(
  err: unknown,
  fallback: string
): { message: string; code?: string; status?: number } {
  const response = (
    err as {
      response?: { status?: number; data?: { message?: string; details?: { code?: string } } };
    }
  )?.response;
  const data = response?.data;
  const message = typeof data?.message === 'string' && data.message.trim() ? data.message : fallback;
  const code = typeof data?.details?.code === 'string' ? data.details.code : undefined;
  return { message, code, status: response?.status };
}

/**
 * The list on screen was built before the attempt changed on the server (timed
 * out, finished in another tab). Returns friendlier copy and whether the list
 * must be refetched. Works against older servers that send no error code.
 */
function describeStaleResume(parsed: {
  message: string;
  code?: string;
  status?: number;
}): { message: string; stale: boolean } {
  const expiredCopy =
    "This test's time has ended, so it was submitted automatically. You can view your result or retake it.";
  if (parsed.code === ATTEMPT_EXPIRED || (!parsed.code && /expired/i.test(parsed.message))) {
    return { message: expiredCopy, stale: true };
  }
  if (parsed.code === ATTEMPT_NOT_RESUMABLE) {
    return {
      message: 'This attempt is already finished. You can view your result or retake it.',
      stale: true,
    };
  }
  if (parsed.status === 404) {
    return { message: 'This attempt is no longer available.', stale: true };
  }
  if (!parsed.code && parsed.status === 400) {
    return { message: parsed.message, stale: true };
  }
  return { message: parsed.message, stale: false };
}

interface UseLaunchAttemptOptions {
  /** Called when a launch failed because the list on screen is out of date. */
  onStale?: () => void;
}

export function useLaunchAttempt({ onStale }: UseLaunchAttemptOptions = {}) {
  const router = useRouter();
  const [startingTestId, setStartingTestId] = useState<string | null>(null);
  const [startError, setStartError] = useState<LaunchError | null>(null);

  const goToAttempt = (data: StartAttemptData | ResumeAttemptData) => {
    void loadMathpix();
    cacheAttempt(data);
    router.push(`/dashboard/attempt/${data.attemptId}`);
  };

  const start = async (testId: string) => {
    if (startingTestId) return;
    setStartingTestId(testId);
    setStartError(null);
    try {
      const data = await startMockTestAttempt(testId);
      goToAttempt(data);
    } catch (err: unknown) {
      const parsed = readApiError(err, 'Could not start the test. Please try again.');
      setStartError({
        message: parsed.message,
        code: parsed.code,
        testId: parsed.code === ENTITLEMENT_REQUIRED ? testId : undefined,
      });
      setStartingTestId(null);
      // 409: an attempt already exists (or retakes are closed), so the card was stale
      if (parsed.status === 409) onStale?.();
    }
  };

  const resume = async (testId: string, attemptId: string) => {
    if (startingTestId) return;
    setStartingTestId(testId);
    setStartError(null);
    try {
      const data = await resumeAttempt(attemptId);
      goToAttempt(data);
    } catch (err: unknown) {
      const parsed = readApiError(err, 'Could not resume the test. Please try again.');
      const stale = describeStaleResume(parsed);
      setStartError({ message: stale.message, code: parsed.code });
      setStartingTestId(null);
      if (stale.stale) onStale?.();
    }
  };

  return { startingTestId, startError, start, resume };
}
