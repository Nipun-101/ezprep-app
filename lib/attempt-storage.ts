import { StartAttemptData, ResumeAttemptData } from '@/lib/api/attempts';
import { computeAttemptSecondsLeft, getCurrentSession } from '@/lib/attempt-sessions';

export const ATTEMPT_STORAGE_PREFIX = 'ezp:mockAttempt:';

type AttemptPayload = StartAttemptData | ResumeAttemptData;

/**
 * What is stored. `secondsLeftAtCache` is the server's clock at the moment the
 * payload arrived, so the offline fallback never has to compare a server
 * `startedAt` against this device's clock.
 */
interface CachedAttemptEnvelope {
  v: 2;
  cachedAt: number;
  secondsLeftAtCache: number;
  data: AttemptPayload;
}

/**
 * Seconds left on the running timer for a payload that has just come back from
 * the server (start or resume), so no time has elapsed on it yet.
 */
function secondsLeftWhenFresh(data: AttemptPayload): number {
  if ('timeRemaining' in data && typeof data.timeRemaining === 'number') {
    return Math.max(0, data.timeRemaining);
  }
  const session = getCurrentSession(data.mockTestData);
  if (session) {
    return Math.max(0, session.durationInMinutes * 60 - (session.timeConsumed ?? 0));
  }
  return Math.max(0, data.mockTestData.durationInMinutes * 60);
}

export function cacheAttempt(data: AttemptPayload) {
  try {
    const envelope: CachedAttemptEnvelope = {
      v: 2,
      cachedAt: Date.now(),
      secondsLeftAtCache: secondsLeftWhenFresh(data),
      data,
    };
    sessionStorage.setItem(`${ATTEMPT_STORAGE_PREFIX}${data.attemptId}`, JSON.stringify(envelope));
  } catch {
    // ignore quota / unavailable
  }
}

export function clearCachedAttempt(attemptId: string) {
  try {
    sessionStorage.removeItem(`${ATTEMPT_STORAGE_PREFIX}${attemptId}`);
  } catch {
    // ignore
  }
}

function isEnvelope(value: unknown): value is CachedAttemptEnvelope {
  const candidate = value as Partial<CachedAttemptEnvelope> | null;
  return (
    !!candidate &&
    candidate.v === 2 &&
    typeof candidate.cachedAt === 'number' &&
    typeof candidate.secondsLeftAtCache === 'number' &&
    !!candidate.data
  );
}

function readRaw(attemptId: string): unknown {
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(`${ATTEMPT_STORAGE_PREFIX}${attemptId}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function readCachedAttempt(attemptId: string): AttemptPayload | null {
  const stored = readRaw(attemptId);
  if (!stored) return null;
  if (isEnvelope(stored)) return stored.data;
  // Entry written before the envelope existed (a test open across a deploy)
  return stored as AttemptPayload;
}

/**
 * The cached payload with the time left on its running timer, counted down
 * from when it was cached. Only used when the server cannot be reached.
 */
export function readCachedAttemptWithClock(
  attemptId: string
): { data: AttemptPayload; secondsLeft: number } | null {
  const stored = readRaw(attemptId);
  if (!stored) return null;

  if (isEnvelope(stored)) {
    const sinceCached = Math.max(0, Math.floor((Date.now() - stored.cachedAt) / 1000));
    return {
      data: stored.data,
      secondsLeft: Math.max(0, stored.secondsLeftAtCache - sinceCached),
    };
  }

  const legacy = stored as AttemptPayload;
  return { data: legacy, secondsLeft: computeAttemptSecondsLeft(legacy) };
}
