import { NavLink, Link, useNavigate } from "react-router-dom";
import {
  BarChart3,
  Bot,
  Coffee,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  MessageSquareWarning,
  Package,
  ShoppingBag,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const ADMIN_NAV = [
  { label: "Dashboard", to: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Brew Buddy AI", to: "/admin/assistant", icon: Bot },
  { label: "Order Management", to: "/admin/orders", icon: Package },
  { label: "Support Tickets", to: "/admin/tickets", icon: MessageSquareWarning },
  { label: "AI Evaluation", to: "/admin/evaluation", icon: BarChart3 },
  { label: "Products & Offers", to: "/admin/products", icon: ShoppingBag },
];

export function AdminSidebar({ mobileOpen, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = () => {
    logout();
    onClose?.();
    navigate("/login?role=customer", { replace: true });
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-espresso-900 text-cream-100">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
        <Link to="/admin/dashboard" className="inline-flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-caramel-500/60 bg-espresso-800 text-caramel-200">
            <Coffee className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="flex flex-col">
            <span className="font-serif text-lg font-bold leading-none text-cream-50">
              Daily Brew
            </span>
            <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-caramel-200">
              Support Ops
            </span>
          </span>
        </Link>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close sidebar"
          className="rounded-lg p-1.5 text-cream-100/70 hover:bg-white/10 hover:text-cream-50 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav aria-label="Admin navigation" className="flex-1 space-y-1 px-3 py-5">
        {ADMIN_NAV.map(({ label, to, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onClose}
            className={({ isActive }) =>
              `flex min-h-[44px] items-center gap-3 rounded-[10px] px-3.5 text-sm font-medium transition ${
                isActive
                  ? "bg-espresso-800 text-caramel-200 border border-caramel-500/35 shadow-sm"
                  : "text-cream-100/80 hover:bg-white/5 hover:text-cream-50"
              }`
            }
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="rounded-xl bg-espresso-950/60 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-xs font-semibold text-cream-50">
              {user?.name || "Internal Support Team"}
            </p>
            <span className="rounded-full bg-caramel-500/20 px-2 py-0.5 text-[10px] font-semibold uppercase text-caramel-200">
              Admin
            </span>
          </div>
          <p className="mt-0.5 truncate font-mono text-[11px] text-caramel-200/80">
            {user?.email || "support@dailybrew.in"}
          </p>
          <div className="mt-3 space-y-2">
            <Link
              to="/"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-caramel-500/40 bg-espresso-800 px-3 py-2 text-xs font-semibold text-caramel-200 transition hover:bg-espresso-700"
            >
              <span>View Storefront</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-cream-100 transition hover:bg-red-950/60 hover:text-red-200"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out / Switch User</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent espresso sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-espresso-800 lg:fixed lg:inset-y-0 lg:left-0 lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            onClick={onClose}
            className="fixed inset-0 bg-espresso-950/65 backdrop-blur-xs"
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-64 max-w-[82vw] shadow-modal">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
