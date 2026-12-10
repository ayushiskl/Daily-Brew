const TONE_MAP = {
  // Order statuses
  packed: "bg-status-warningBg text-status-warning border-amber-300/70",
  shipped: "bg-status-infoBg text-status-info border-sky-300/70",
  delivered: "bg-status-successBg text-status-success border-emerald-300/70",
  returned: "bg-status-dangerBg text-status-danger border-rose-300/70",
  // Ticket statuses
  open: "bg-status-warningBg text-status-warning border-amber-300/70",
  resolved: "bg-status-successBg text-status-success border-emerald-300/70",
  // Flags & AI badges
  danger: "bg-status-dangerBg text-status-danger border-rose-300",
  warning: "bg-status-warningBg text-status-warning border-amber-300",
  success: "bg-status-successBg text-status-success border-emerald-300",
  info: "bg-status-infoBg text-status-info border-sky-300",
  ai: "bg-purple-50 text-purple-800 border-purple-200",
  muted: "bg-cream-100 text-espresso-muted border-beige-200",
  // Offer lifecycle
  active: "bg-status-successBg text-status-success border-emerald-300",
  scheduled: "bg-status-infoBg text-status-info border-sky-300",
  expired: "bg-cream-100 text-espresso-muted border-beige-200",
  disabled: "bg-status-dangerBg text-status-danger border-rose-200",
};

export function StatusBadge({ tone = "muted", children, className = "", ...props }) {
  const styles = TONE_MAP[String(tone).toLowerCase()] || TONE_MAP.muted;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${styles} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}
