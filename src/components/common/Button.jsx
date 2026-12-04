export function Button({
  variant = 'primary',
  className = '',
  children,
  type = 'button',
  ...rest
}) {
  const base =
    'inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] text-sm font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

  const variants = {
    primary: 'bg-accent text-on-accent hover:bg-accent-hover',
    secondary:
      'bg-surface text-ink border border-line hover:bg-subtle hover:border-line-strong',
    danger: 'bg-danger-bg text-white hover:bg-danger-hover',
    ghost: 'bg-transparent text-muted hover:text-ink hover:bg-subtle',
  };

  return (
    <button
      type={type}
      className={`${base} ${variants[variant] || variants.primary} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
