export function AndroidIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M3 18a9 9 0 0 1 4.2-7.6L5.6 7.6a.75.75 0 1 1 1.3-.75l1.65 2.86a9 9 0 0 1 6.9 0l1.65-2.86a.75.75 0 1 1 1.3.75l-1.6 2.8A9 9 0 0 1 21 18H3Zm5-2.75a1.1 1.1 0 1 0 0-2.2 1.1 1.1 0 0 0 0 2.2Zm8 0a1.1 1.1 0 1 0 0-2.2 1.1 1.1 0 0 0 0 2.2Z" />
    </svg>
  );
}

export function PlayStoreIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M4.3 2.6c-.2.2-.3.6-.3 1v16.8c0 .4.1.8.3 1l9-9.4-9-9.4Zm10.1 10.5-8.2 8.6 10.6-6-2.4-2.6Zm0-2.2 2.4-2.6-10.6-6 8.2 8.6Zm3.8-1.8L15.5 12l2.7 2.9 2.6-1.5c1-.6 1-2.2 0-2.8l-2.6-1.5Z" />
    </svg>
  );
}
