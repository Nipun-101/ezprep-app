/**
 * MSG91's standard OTP widget. One widget id serves mobile and email; each
 * caller picks the channel. The widget sends and checks the code, and returns
 * an access token that the API verifies with MSG91.
 */

const SCRIPT_SRC = 'https://verify.msg91.com/otp-provider.js';

export type OtpChannel = 'mobile' | 'email';

interface Msg91WidgetConfig {
  widgetId: string | undefined;
  tokenAuth: string | undefined;
  identifier: string;
  exposeMethods: boolean;
  /** Read by otp-provider.js. It names the channel to hide. */
  hideMethod: OtpChannel;
  success: (data: unknown) => void;
  failure: (error: unknown) => void;
}

declare global {
  interface Window {
    initSendOTP?: (config: Msg91WidgetConfig) => void;
  }
}

let scriptPromise: Promise<void> | null = null;

/** Load the widget script once per page. A failed load can be retried. */
function loadScript(): Promise<void> {
  if (typeof window.initSendOTP === 'function') return Promise.resolve();
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SCRIPT_SRC;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      script.remove();
      scriptPromise = null;
      reject(new Error('Could not load OTP verification'));
    };
    document.body.appendChild(script);
  });
  return scriptPromise;
}

/** Open the widget popup. Rejects only when the widget cannot be loaded. */
export async function openOtpWidget(options: {
  channel: OtpChannel;
  /** Prefills the popup. The user can still change it. */
  identifier?: string;
  onToken: (accessToken: string) => void;
  onError: (error: unknown) => void;
}): Promise<void> {
  await loadScript();
  if (!window.initSendOTP) {
    throw new Error('OTP verification is not available');
  }

  window.initSendOTP({
    widgetId: process.env.NEXT_PUBLIC_MSG91_WIDGET_ID,
    tokenAuth: process.env.NEXT_PUBLIC_MSG91_TOKEN_AUTH,
    identifier: options.identifier ?? '',
    exposeMethods: false,
    hideMethod: options.channel === 'mobile' ? 'email' : 'mobile',
    success: (data: unknown) => {
      // MSG91 returns the access token in `message`.
      const token = (data as { message?: unknown } | null)?.message;
      if (typeof token === 'string' && token) {
        options.onToken(token);
        return;
      }
      options.onError({
        message: 'We could not confirm that code. Please try again.',
      });
    },
    failure: options.onError,
  });
}

export function isOtpCancelled(error: unknown): boolean {
  const e =
    error && typeof error === 'object'
      ? (error as { closeByUser?: boolean; message?: unknown; type?: unknown })
      : null;
  if (e?.closeByUser === true) return true;
  const rawMsg = typeof e?.message === 'string' ? e.message.toLowerCase() : '';
  const typeStr = typeof e?.type === 'string' ? e.type.toLowerCase() : '';
  return rawMsg.includes('cancel') || typeStr.includes('cancel');
}

export function otpErrorMessage(error: unknown): string {
  const e =
    error && typeof error === 'object'
      ? (error as { message?: unknown })
      : null;
  const rawMsg = typeof e?.message === 'string' ? e.message.trim() : '';
  return (
    rawMsg ||
    'That code didn’t match or something went wrong. Please try again.'
  );
}
