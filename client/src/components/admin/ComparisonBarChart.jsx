export function ComparisonBarChart({
  title,
  subtitle,
  items = [],
  emptyMessage = "No measured data available yet.",
}) {
  const validItems = items.filter(
    (item) => typeof item.value === "number" && !Number.isNaN(item.value)
  );
  const maxVal = validItems.reduce((max, item) => Math.max(max, item.value), 0);

  return (
    <div className="rounded-panel border border-beige-200 bg-white p-5 shadow-sm">
      <h3 className="font-serif text-lg font-semibold text-espresso-900">{title}</h3>
      {subtitle && <p className="mt-0.5 text-xs text-espresso-muted">{subtitle}</p>}

      {validItems.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-beige-300 bg-cream-50 px-4 py-6 text-center text-xs text-espresso-muted">
          {emptyMessage}
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          {validItems.map((item) => {
            const pct = maxVal > 0 ? Math.max(4, Math.round((item.value / maxVal) * 100)) : 0;
            return (
              <div key={item.label}>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-espresso-800">{item.label}</span>
                  <span className="font-mono font-semibold text-espresso-900">
                    {item.formattedValue ?? item.value}
                  </span>
                </div>
                <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-cream-100">
                  <div
                    style={{ width: `${pct}%` }}
                    className={`h-full rounded-full transition-all duration-500 ${
                      item.barClassName || "bg-espresso-900"
                    }`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
