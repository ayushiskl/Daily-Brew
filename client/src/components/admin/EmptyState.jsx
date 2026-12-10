import { AlertCircle, Inbox, RefreshCw } from "lucide-react";
import { Button } from "../ui/Button";

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  actionLabel,
  onAction,
  tone = "default",
}) {
  const isError = tone === "error";
  const DisplayIcon = isError ? AlertCircle : Icon;

  return (
    <div
      className={`rounded-panel border p-8 text-center ${
        isError
          ? "border-status-danger/30 bg-status-dangerBg"
          : "border-beige-200 bg-white"
      }`}
    >
      <span
        className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full ${
          isError
            ? "bg-white text-status-danger"
            : "bg-cream-100 text-caramel-600"
        }`}
      >
        <DisplayIcon className="h-5 w-5" aria-hidden="true" />
      </span>
      <h3 className="mt-3.5 font-serif text-lg font-semibold text-espresso-900">
        {title}
      </h3>
      {description && (
        <p className="mx-auto mt-1.5 max-w-md text-sm text-espresso-muted">
          {description}
        </p>
      )}
      {actionLabel && onAction && (
        <Button variant="primary" size="sm" onClick={onAction} className="mt-5">
          {isError && <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />}
          <span>{actionLabel}</span>
        </Button>
      )}
    </div>
  );
}
