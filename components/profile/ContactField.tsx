'use client';

import { useId } from 'react';
import { BadgeCheck, Loader2 } from 'lucide-react';
import { useContactVerification } from '@/hooks/useContactVerification';
import type { ApiUserProfile } from '@/lib/api/users';
import type { OtpChannel } from '@/lib/msg91/otpWidget';

const COPY = {
  mobile: { label: 'Phone Number', add: 'Add phone', inputType: 'tel' },
  email: { label: 'Email Address', add: 'Add email', inputType: 'email' },
} as const;

interface Props {
  channel: OtpChannel;
  value: string | undefined;
  verified: boolean;
  onVerified: (profile: ApiUserProfile) => void;
}

/** A contact detail that can only be set by proving it with an OTP. */
export default function ContactField({
  channel,
  value,
  verified,
  onVerified,
}: Props) {
  const id = useId();
  const { status, error, start, retry } = useContactVerification(
    channel,
    onVerified,
  );
  const copy = COPY[channel];
  const busy = status !== 'idle';

  return (
    <div>
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <label htmlFor={id} className="block text-sm font-medium text-gray-700">
          {copy.label}
        </label>
        {verified && (
          <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2 py-0.5 text-xs font-medium text-teal-800">
            <BadgeCheck className="h-3.5 w-3.5" />
            Verified
          </span>
        )}
      </div>

      <div className="flex gap-2">
        <input
          id={id}
          type={copy.inputType}
          value={value ?? ''}
          placeholder="Not added"
          readOnly
          disabled
          className="min-w-0 flex-1 px-4 py-2.5 border border-gray-100 rounded-xl text-sm bg-gray-50 text-gray-500 cursor-not-allowed"
        />
        {!verified && (
          <button
            type="button"
            onClick={() => void start(value)}
            disabled={busy}
            className="flex shrink-0 items-center gap-2 rounded-xl border border-teal-200 px-4 text-sm font-medium text-teal-700 hover:bg-teal-50 disabled:opacity-60"
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            {value ? 'Verify' : copy.add}
          </button>
        )}
      </div>

      {error ? (
        <p role="alert" className="text-xs text-red-600 mt-1">
          {error}{' '}
          {retry && (
            <button type="button" onClick={retry} className="font-medium underline">
              Try again
            </button>
          )}
        </p>
      ) : (
        !verified && (
          <p className="text-xs text-gray-400 mt-1">
            We&apos;ll send a code to confirm it&apos;s yours.
          </p>
        )
      )}
    </div>
  );
}
