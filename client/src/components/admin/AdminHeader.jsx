import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Menu, Search } from "lucide-react";

export function AdminHeader({ title, subtitle, onOpenSidebar }) {
  const [quickQuery, setQuickQuery] = useState("");
  const navigate = useNavigate();

  const handleQuickLookup = (e) => {
    e.preventDefault();
    const trimmed = quickQuery.trim();
    if (!trimmed) return;
    navigate(`/admin/orders?q=${encodeURIComponent(trimmed)}`);
    setQuickQuery("");
  };

  return (
    <header className="sticky top-0 z-30 flex min-h-[64px] flex-wrap items-center justify-between gap-3 border-b border-beige-200 bg-cream-50/95 px-4 py-3 backdrop-blur-md sm:px-6">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-beige-300 bg-white text-espresso-900 hover:bg-cream-100 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="min-w-0">
          <h1 className="truncate font-serif text-xl font-bold text-espresso-900 sm:text-2xl">
            {title}
          </h1>
          {subtitle && (
            <p className="hidden truncate text-xs text-espresso-muted sm:block">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      <form
        onSubmit={handleQuickLookup}
        className="flex w-full items-center gap-2 sm:w-auto"
      >
        <div className="relative flex-1 sm:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-espresso-muted"
            aria-hidden="true"
          />
          <input
            type="text"
            value={quickQuery}
            onChange={(e) => setQuickQuery(e.target.value)}
            placeholder="Quick lookup: Phone, DB10231, AWB..."
            aria-label="Quick order lookup"
            className="min-h-[38px] w-full rounded-full border border-beige-300 bg-white pl-9 pr-4 text-xs text-espresso-900 placeholder:text-espresso-muted/75 focus:border-caramel-500 focus:outline-none focus:ring-2 focus:ring-caramel-500/25"
          />
        </div>
      </form>
    </header>
  );
}
