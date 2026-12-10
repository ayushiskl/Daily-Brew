import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Coffee, LogIn, ShieldAlert } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export function ProtectedRoute({ children, requiredRole }) {
  const { user, loading, isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-cream-50 px-4 text-espresso-900">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-espresso-900 text-caramel-200 shadow-card">
          <Coffee className="h-5 w-5 animate-pulse" aria-hidden="true" />
        </div>
        <p className="mt-4 font-serif text-lg font-semibold">
          Verifying your Daily Brew session...
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    const roleParam = requiredRole === "admin" ? "admin" : "customer";
    const redirect = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?role=${roleParam}&redirect=${redirect}`} replace />;
  }

  if (requiredRole && user?.role !== requiredRole) {
    const handleSwitchToAdmin = () => {
      logout();
      const redirect = encodeURIComponent(location.pathname + location.search);
      navigate(`/login?role=${requiredRole}&redirect=${redirect}`, { replace: true });
    };

    return (
      <div className="flex min-h-screen items-center justify-center bg-cream-50 px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-beige-200 bg-white p-8 text-center shadow-card">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-800">
            <ShieldAlert className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="mt-5 font-serif text-2xl font-bold text-espresso-900">
            Admin Support Access Required
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-espresso-muted">
            You are currently signed in as{" "}
            <strong className="text-espresso-900">{user.name}</strong> (
            <span className="font-mono text-xs">{user.email}</span>) with a{" "}
            <span className="font-semibold capitalize">{user.role}</span> account.
            Internal Support Ops requires an <strong>Admin</strong> account.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={handleSwitchToAdmin}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-espresso-900 px-5 text-sm font-semibold text-cream-50 transition hover:bg-espresso-800"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>Switch to Admin Login</span>
            </button>
            <Link
              to="/"
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-beige-300 bg-cream-50 px-5 text-sm font-semibold text-espresso-900 transition hover:bg-cream-100"
            >
              Back to Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
