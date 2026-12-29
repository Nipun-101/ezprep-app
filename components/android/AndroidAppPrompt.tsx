'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { X } from 'lucide-react';
import { useAuthSession } from '@/components/providers/AuthSessionProvider';
import {
  hasSeenAppPrompt,
  isAndroid,
  markAppPromptSeen,
  PLAY_STORE_URL,
} from '@/lib/android-app';
import { AndroidIcon } from './AndroidIcons';

const ALLOWED_PREFIXES = ['/dashboard', '/analytics'];
/** Never interrupt a test or a payment. */
const BLOCKED_PREFIXES = ['/dashboard/attempt', '/dashboard/checkout'];

/** Shown once per browser to signed-in students on Android. */
export default function AndroidAppPrompt() {
  const pathname = usePathname();
  const { status } = useAuthSession();
  const [open, setOpen] = useState(false);

  const eligible =
    status === 'authenticated' &&
    ALLOWED_PREFIXES.some((prefix) => pathname.startsWith(prefix)) &&
    !BLOCKED_PREFIXES.some((prefix) => pathname.startsWith(prefix));

  useEffect(() => {
    if (!eligible || !isAndroid() || hasSeenAppPrompt()) return;

    const timer = window.setTimeout(() => {
      // Saved as soon as it appears, so ignoring it or reloading does not repeat it.
      if (markAppPromptSeen()) setOpen(true);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [eligible]);

  if (!open || !eligible) return null;

  return (
    <div className="fixed inset-x-3 bottom-3 z-40 animate-in fade-in slide-in-from-bottom-4 duration-300 sm:inset-x-auto sm:bottom-5 sm:left-5 sm:w-[340px]">
      <div className="relative rounded-2xl border border-neutral-200 bg-white p-4 shadow-[0_12px_40px_rgba(15,23,42,0.22)]">
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="absolute right-2 top-2 rounded-md p-1.5 text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-800"
          aria-label="Dismiss Android app prompt"
        >
          <X className="h-4 w-4" />
        </button>
        <div className="flex items-center gap-3 pr-6">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <AndroidIcon className="h-6 w-6" />
          </span>
          <div>
            <p className="text-sm font-semibold text-neutral-900">Get Ez Prep for Android</p>
            <p className="text-xs text-neutral-500">Your prep, one tap from your home screen.</p>
          </div>
        </div>
        <a
          href={PLAY_STORE_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => setOpen(false)}
          className="mt-4 flex h-10 w-full items-center justify-center rounded-lg bg-teal-600 text-sm font-medium text-white transition hover:bg-teal-700"
        >
          Get the app
        </a>
      </div>
    </div>
  );
}
