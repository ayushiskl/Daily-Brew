export function LoadingSkeleton({ rows = 4, className = "" }) {
  return (
    <div className={`space-y-3 ${className}`} aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }).map((_, idx) => (
        <div
          key={idx}
          className="h-14 animate-pulse rounded-panel border border-beige-200 bg-cream-100/70"
        />
      ))}
    </div>
  );
}
