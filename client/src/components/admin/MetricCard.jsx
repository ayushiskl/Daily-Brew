export function MetricCard({
  label,
  value,
  subtext,
  icon: Icon,
  tone = "default",
  loading = false,
}) {
  const toneStyles = {
    default: "border-beige-200 bg-white",
    danger: "border-rose-300 bg-rose-50/50",
    warning: "border-amber-300 bg-amber-50/40",
    success: "border-emerald-300 bg-emerald-50/40",
    accent: "border-caramel-500/40 bg-cream-100/70",
  };

  const iconTone = {
    default: "bg-cream-100 text-espresso-800",
    danger: "bg-status-dangerBg text-status-danger",
    warning: "bg-status-warningBg text-status-warning",
    success: "bg-status-successBg text-status-success",
    accent: "bg-espresso-900 text-caramel-200",
  };

  if (loading) {
    return (
      <div className="rounded-panel border border-beige-200 bg-white p-5 shadow-sm">
        <div className="h-4 w-24 animate-pulse rounded bg-cream-100" />
        <div className="mt-4 h-8 w-20 animate-pulse rounded bg-cream-100" />
        <div className="mt-3 h-3 w-32 animate-pulse rounded bg-cream-100" />
      </div>
    );
  }

  return (
    <div
      className={`rounded-panel border p-5 shadow-sm transition hover:shadow-card ${
        toneStyles[tone] || toneStyles.default
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-[0.1em] text-espresso-muted">
          {label}
        </p>
        {Icon && (
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
              iconTone[tone] || iconTone.default
            }`}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
        )}
      </div>
      <p className="mt-3 break-words font-mono text-xl font-bold tracking-tight text-espresso-900 sm:text-2xl">
        {value}
      </p>
      {subtext && (
        <p className="mt-1.5 text-xs text-espresso-muted leading-snug">{subtext}</p>
      )}
    </div>
  );
}
