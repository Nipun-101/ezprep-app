import Image from 'next/image';
import { PLAY_STORE_URL } from '@/lib/android-app';
import { AndroidIcon } from './AndroidIcons';

export default function AndroidAppSection() {
  return (
    <section className="bg-white px-4 pb-16 pt-4 sm:pb-20">
      <div className="mx-auto max-w-6xl">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-teal-600 via-teal-500 to-emerald-500 px-6 py-10 text-white shadow-xl shadow-teal-200 sm:px-10 sm:py-12 lg:px-14">
          <div
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage: 'radial-gradient(circle, white 1.5px, transparent 1.5px)',
              backgroundSize: '30px 30px',
            }}
            aria-hidden="true"
          />
          <div className="relative flex flex-col items-center gap-10 text-center lg:flex-row lg:justify-between lg:text-left">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold uppercase tracking-widest ring-1 ring-white/30">
                <AndroidIcon className="h-4 w-4" />
                Now on Android
              </span>
              <h2 className="mt-5 text-3xl font-extrabold leading-tight [text-wrap:balance] sm:text-4xl">
                Your next mock test fits in your pocket
              </h2>
              <p className="mt-4 text-base text-teal-50">
                Ez Prep is now available for Android. Download it today and keep your
                preparation going, wherever you are.
              </p>
              <a
                href={PLAY_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-block rounded-xl transition-transform hover:-translate-y-0.5"
              >
                <Image
                  src="/google-play-badge.png"
                  alt="Get it on Google Play"
                  width={207}
                  height={80}
                  className="-mx-3 max-w-none"
                />
              </a>
            </div>

            <div className="hidden shrink-0 rounded-2xl bg-white p-4 text-center shadow-lg lg:block">
              <Image
                src="/ezprep-android-qr.svg"
                alt="QR code for Ez Prep on Google Play"
                width={168}
                height={168}
              />
              <p className="mt-2 text-sm font-semibold text-gray-900">Scan to download</p>
              <p className="text-xs text-gray-500">Use your Android phone</p>
            </div>
          </div>
        </div>
        <p className="mt-3 text-center text-xs text-gray-400">
          Google Play and the Google Play logo are trademarks of Google LLC.
        </p>
      </div>
    </section>
  );
}
