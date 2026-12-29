export const PLAY_STORE_URL =
  'https://play.google.com/store/apps/details?id=in.ezprep.app&hl=en_IN';

const PROMPT_SEEN_KEY = 'ezprep.androidApp.prompt.seen';

/** Client only. False when the browser does not identify itself as Android. */
export function isAndroid(): boolean {
  if (typeof navigator === 'undefined') return false;
  const platform = (navigator as Navigator & { userAgentData?: { platform?: string } })
    .userAgentData?.platform;
  return platform === 'Android' || /Android/i.test(navigator.userAgent);
}

export function hasSeenAppPrompt(): boolean {
  try {
    return localStorage.getItem(PROMPT_SEEN_KEY) !== null;
  } catch {
    // Without storage we cannot promise "once", so treat it as already seen.
    return true;
  }
}

/** Returns false if the flag could not be saved. */
export function markAppPromptSeen(): boolean {
  try {
    localStorage.setItem(PROMPT_SEEN_KEY, new Date().toISOString());
    return true;
  } catch {
    return false;
  }
}
