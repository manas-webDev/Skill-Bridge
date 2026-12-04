import { User } from 'lucide-react';

function getInitials(name) {
  if (typeof name !== 'string' || !name.trim()) return '';

  const words = name.trim().split(/\s+/);

  if (words.length === 1) return Array.from(words[0]).slice(0, 2).join('').toUpperCase();

  return (Array.from(words[0])[0] + Array.from(words[1])[0]).toUpperCase();
}

const SIZE_CLASSES = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
  xl: 'w-14 h-14 text-lg',
};

export function Avatar({ name = '', size = 'md', highlight = false }) {
  const initials = getInitials(name);

  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  return (
    <div
      role="img"
      aria-label={name || 'User profile'}
      className={`${sizeClass} rounded-full flex items-center justify-center font-semibold shrink-0 border ${
        highlight
          ? 'bg-accent text-on-accent border-accent'
          : 'bg-accent-soft text-accent-text border-accent-border'
      }`}
    >
      {initials ? (
        <span aria-hidden="true">{initials}</span>
      ) : (
        <User className="w-4 h-4" aria-hidden="true" />
      )}
    </div>
  );
}
