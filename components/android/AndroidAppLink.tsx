'use client';

import { useEffect, useState } from 'react';
import { isAndroid, PLAY_STORE_URL } from '@/lib/android-app';
import { AndroidIcon } from './AndroidIcons';

/** Sidebar link: Android browsers on phone and tablet widths only. */
export default function AndroidAppLink() {
  const [show, setShow] = useState(false);

  useEffect(() => setShow(isAndroid()), []);

  if (!show) return null;

  return (
    <a
      href={PLAY_STORE_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-1 flex items-center gap-2 border-t border-gray-200 pb-0.5 pt-3 text-sm font-medium text-gray-600 hover:text-gray-900 lg:hidden"
    >
      <AndroidIcon className="h-4 w-4 shrink-0 text-emerald-500" />
      Get Ez Prep for Android
    </a>
  );
}
