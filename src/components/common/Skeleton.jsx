export function SkeletonList({ count = 4 }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5" aria-hidden="true">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="bg-surface border border-line rounded-xl p-6 space-y-4 animate-pulse"
        >
          <div className="h-3.5 w-28 bg-subtle rounded-md" />
          <div className="h-5 w-44 bg-line rounded-md" />
          <div className="space-y-2 pt-1">
            <div className="h-3.5 w-full bg-subtle rounded-md" />
            <div className="h-3.5 w-4/5 bg-subtle rounded-md" />
          </div>
          <div className="h-9 w-28 bg-line rounded-lg pt-2" />
        </div>
      ))}
    </div>
  );
}
