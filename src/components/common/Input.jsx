import { useId } from 'react';

import { AlertCircle } from 'lucide-react';

export function Input({ label, error, hint, id, className = '', ...rest }) {
  const fallbackId = useId();

  const inputId = id || fallbackId;

  const hintId = hint && !error ? `${inputId}-hint` : undefined;

  const errorId = error ? `${inputId}-error` : undefined;

  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-ink"
        >
          {label}
        </label>
      )}

      <input
        id={inputId}
        aria-invalid={Boolean(error)}
        aria-describedby={errorId || hintId}
        className={`w-full px-3.5 py-2.5 min-h-[44px] text-base sm:text-sm rounded-lg bg-input text-ink placeholder:text-placeholder border transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-accent ${
          error
            ? 'border-danger'
            : 'border-line hover:border-line-strong'
        } ${className}`}
        {...rest}
      />

      {hint && !error && (
        <p id={hintId} className="text-xs text-muted">{hint}</p>
      )}

      {error && (
        <p id={errorId} role="alert" className="flex items-center gap-1.5 text-xs text-danger">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
