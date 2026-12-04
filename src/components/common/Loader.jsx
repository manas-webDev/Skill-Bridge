import { Loader2 } from 'lucide-react';

export function Loader({ label = 'Loading...' }) {
  return (
    <div
      className="flex flex-col items-center justify-center gap-3 py-16 text-muted"
      role="status"
      aria-live="polite"
    >
      <Loader2 className="w-6 h-6 animate-spin text-accent" aria-hidden="true" />
      <p className="text-sm">{label}</p>
    </div>
  );
}
