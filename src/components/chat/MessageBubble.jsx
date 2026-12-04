import { Avatar } from '../common/Avatar';

export function MessageBubble({
  message,
  senderLabel,
  isMine,
  time,
}) {
  return (
    <div className="flex items-start gap-3 px-4 py-2.5 rounded-lg hover:bg-subtle/55 transition-colors">
      <div className="mt-0.5">
        <Avatar name={senderLabel} size="sm" highlight={isMine} />
      </div>

      <div className="flex-1 min-w-0 space-y-1">
        <div className="flex items-baseline gap-2 min-w-0">
          <span className="text-sm font-semibold text-ink truncate">
            {senderLabel}
          </span>
          {isMine && (
            <span className="text-xs font-medium text-accent-text">
              You
            </span>
          )}
          {time && (
            <span className="text-xs tabular-nums text-muted">
              {time}
            </span>
          )}
        </div>

        {message?.text && (
          <p className="font-[system-ui,-apple-system,sans-serif] text-sm text-ink leading-relaxed whitespace-pre-wrap break-words">
            {message.text}
          </p>
        )}
      </div>
    </div>
  );
}
