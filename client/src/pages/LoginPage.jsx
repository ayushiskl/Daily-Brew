import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  Coffee,
  Eye,
  EyeOff,
  KeyRound,
  LogOut,
  ShieldCheck,
  User,
  UserPlus,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const DEMO_ACCOUNTS = {
  customer: [
    {
      label: "Asha R (2 Orders · 1 Delayed)",
      email: "asha@dailybrew.in",
      password: "Coffee@2026",
    },
    {
      label: "Rohit K (1 Delivered Order)",
      email: "rohit@dailybrew.in",
      password: "Coffee@2026",
    },
  ],
  admin: [
    {
      label: "Support Ops Admin",
      email: "support@dailybrew.in",
      password: "AdminBrew@2026",
    },
  ],
};

export function LoginPage({ defaultRole = "customer" }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, login, register, logout } = useAuth();

  const urlRole = searchParams.get("role") === "admin" ? "admin" : defaultRole;
  const redirectParam = searchParams.get("redirect") || "";

  const [roleTab, setRoleTab] = useState(urlRole);
  const [mode, setMode] = useState("login"); // "login" | "register" (customer only)
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const paramRole = searchParams.get("role");
    if (paramRole === "admin" || paramRole === "customer") {
      setRoleTab(paramRole);
      if (paramRole === "admin") setMode("login");
    }
  }, [searchParams]);

  const handleSelectRole = (nextRole) => {
    setRoleTab(nextRole);
    setError("");
    if (nextRole === "admin") {
      setMode("login");
    }
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set("role", nextRole);
    setSearchParams(nextParams, { replace: true });
  };

  const handleFillDemo = (acct) => {
    setMode("login");
    setEmail(acct.email);
    setPassword(acct.password);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      let signedInUser;
      if (roleTab === "customer" && mode === "register") {
        signedInUser = await register({ name, email, password, phone });
      } else {
        signedInUser = await login({
          email,
          password,
          expectedRole: roleTab,
        });
      }

      if (redirectParam) {
        const decoded = decodeURIComponent(redirectParam);
        if (decoded.startsWith("/admin") && signedInUser.role !== "admin") {
          navigate("/account", { replace: true });
        } else {
          navigate(decoded, { replace: true });
        }
      } else if (signedInUser.role === "admin") {
        navigate("/admin/dashboard", { replace: true });
      } else {
        navigate("/account", { replace: true });
      }
    } catch (err) {
      setError(err?.message || "Unable to sign in. Please check your credentials.");
    } finally {
      setSubmitting(false);
    }
  };

  const isAdminTab = roleTab === "admin";

  return (
    <div className="min-h-screen bg-cream-50 text-espresso-900">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col justify-center px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-espresso-700 transition hover:text-caramel-600"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Daily Brew Storefront</span>
          </Link>

          {isAuthenticated && user && (
            <div className="flex items-center gap-3 rounded-full border border-beige-300 bg-white px-3.5 py-1.5 text-xs shadow-xs">
              <span className="text-espresso-muted">
                Signed in as <strong className="text-espresso-900">{user.name}</strong> (
                <span className="capitalize font-semibold text-caramel-700">{user.role}</span>)
              </span>
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1 font-semibold text-espresso-900 hover:text-red-700"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>

        <div className="grid overflow-hidden rounded-3xl border border-beige-200 bg-white shadow-card lg:grid-cols-12">
          {/* Brand & Role Overview Column */}
          <div className="flex flex-col justify-between bg-espresso-900 p-8 text-cream-50 lg:col-span-5 lg:p-10">
            <div>
              <div className="inline-flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-caramel-500/60 bg-espresso-800 text-caramel-200">
                  <Coffee className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-serif text-xl font-bold leading-none">Daily Brew</p>
                  <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-caramel-200">
                    Account &amp; Operations Portal
                  </p>
                </div>
              </div>

              <h1 className="mt-8 font-serif text-3xl font-bold leading-tight text-cream-50">
                {isAdminTab
                  ? "Internal Support & AI Operations"
                  : "Welcome Back to Your Daily Ritual"}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-cream-100/80">
                {isAdminTab
                  ? "Sign in with an Admin Support account to access Brew Buddy AI, 1,000+ indexed customer orders, delayed-shipment alerts, and ticket reply tools."
                  : "Sign in as a Customer to track your cold brew orders, check shipment status, or create a new Daily Brew account."}
              </p>

              <div className="mt-8 space-y-3">
                <div
                  className={`rounded-2xl border p-4 transition ${
                    !isAdminTab
                      ? "border-caramel-500/70 bg-espresso-800/90"
                      : "border-white/10 bg-white/5"
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-caramel-200">
                    <User className="h-4 w-4" aria-hidden="true" />
                    <span>Customer Account</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-cream-100/75">
                    Browse storefront, apply active promo offers, and view your personal order
                    history at <span className="font-mono text-cream-50">/account</span>.
                  </p>
                </div>

                <div
                  className={`rounded-2xl border p-4 transition ${
                    isAdminTab
                      ? "border-caramel-500/70 bg-espresso-800/90"
                      : "border-white/10 bg-white/5"
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-caramel-200">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    <span>Admin / Support Agent</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-cream-100/75">
                    Protected access to <span className="font-mono text-cream-50">/admin/*</span>{" "}
                    — Order lookup, Open Tickets, Brew Buddy AI, and Benchmark Evaluation.
                  </p>
                </div>
              </div>
            </div>

            <p className="mt-8 text-[11px] text-cream-100/55">
              Secured with bcrypt password hashing and role-scoped JWT authentication.
            </p>
          </div>

          {/* Interactive Login / Signup Column */}
          <div className="p-6 sm:p-10 lg:col-span-7">
            {/* Dual-Role Switcher Tabs */}
            <div
              role="tablist"
              aria-label="Select login portal"
              className="grid grid-cols-2 gap-2 rounded-2xl border border-beige-200 bg-cream-100/80 p-1.5"
            >
              <button
                type="button"
                role="tab"
                aria-selected={!isAdminTab}
                onClick={() => handleSelectRole("customer")}
                className={`flex min-h-[46px] items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition ${
                  !isAdminTab
                    ? "bg-white text-espresso-900 shadow-sm ring-1 ring-beige-200"
                    : "text-espresso-muted hover:text-espresso-900"
                }`}
              >
                <User className="h-4 w-4 text-caramel-600" aria-hidden="true" />
                <span>Customer Login</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={isAdminTab}
                onClick={() => handleSelectRole("admin")}
                className={`flex min-h-[46px] items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition ${
                  isAdminTab
                    ? "bg-espresso-900 text-cream-50 shadow-sm"
                    : "text-espresso-muted hover:text-espresso-900"
                }`}
              >
                <ShieldCheck className="h-4 w-4 text-caramel-400" aria-hidden="true" />
                <span>Admin / Support Login</span>
              </button>
            </div>

            {/* Sub-header & Customer Sign-In / Sign-Up Toggle */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-serif text-2xl font-bold text-espresso-900">
                  {isAdminTab
                    ? "Admin Support Sign In"
                    : mode === "register"
                    ? "Create Customer Account"
                    : "Customer Sign In"}
                </h2>
                <p className="mt-1 text-xs text-espresso-muted">
                  {isAdminTab
                    ? "Use authorized support credentials to unlock internal tools."
                    : mode === "register"
                    ? "Register to link your phone number and track Daily Brew orders."
                    : "Sign in to view your saved orders and delivery status."}
                </p>
              </div>

              {!isAdminTab && (
                <button
                  type="button"
                  onClick={() => {
                    setMode((prev) => (prev === "login" ? "register" : "login"));
                    setError("");
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-beige-300 bg-cream-50 px-3.5 py-1.5 text-xs font-semibold text-espresso-900 transition hover:border-caramel-500"
                >
                  <UserPlus className="h-3.5 w-3.5 text-caramel-600" aria-hidden="true" />
                  <span>{mode === "register" ? "Have an account? Sign In" : "New Customer? Sign Up"}</span>
                </button>
              )}
            </div>

            {error && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {!isAdminTab && mode === "register" && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="auth-name"
                      className="block text-xs font-semibold uppercase tracking-wide text-espresso-700"
                    >
                      Full Name
                    </label>
                    <input
                      id="auth-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g., Priya Nair"
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-beige-300 bg-cream-50/40 px-3.5 text-sm text-espresso-900 focus:border-caramel-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-caramel-500/20"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="auth-phone"
                      className="block text-xs font-semibold uppercase tracking-wide text-espresso-700"
                    >
                      Phone (Optional, 10 digits)
                    </label>
                    <input
                      id="auth-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g., 9876500011"
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-beige-300 bg-cream-50/40 px-3.5 text-sm text-espresso-900 focus:border-caramel-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-caramel-500/20"
                    />
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-xs font-semibold uppercase tracking-wide text-espresso-700"
                >
                  {isAdminTab ? "Admin Support Email" : "Customer Email"}
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={isAdminTab ? "support@dailybrew.in" : "asha@dailybrew.in"}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-beige-300 bg-cream-50/40 px-3.5 text-sm text-espresso-900 focus:border-caramel-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-caramel-500/20"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-xs font-semibold uppercase tracking-wide text-espresso-700"
                >
                  Password
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="auth-password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={mode === "register" ? 8 : 1}
                    autoComplete={mode === "register" ? "new-password" : "current-password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="min-h-[44px] w-full rounded-xl border border-beige-300 bg-cream-50/40 pl-3.5 pr-11 text-sm text-espresso-900 focus:border-caramel-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-caramel-500/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-espresso-muted hover:text-espresso-900"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className={`mt-2 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold transition disabled:opacity-60 ${
                  isAdminTab
                    ? "bg-espresso-900 text-cream-50 hover:bg-espresso-800"
                    : "bg-caramel-500 text-espresso-950 hover:bg-caramel-400"
                }`}
              >
                {isAdminTab ? (
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <KeyRound className="h-4 w-4" aria-hidden="true" />
                )}
                <span>
                  {submitting
                    ? "Signing in..."
                    : isAdminTab
                    ? "Sign In to Admin Support Portal"
                    : mode === "register"
                    ? "Create Customer Account"
                    : "Sign In as Customer"}
                </span>
              </button>
            </form>

            {/* Quick-Fill Demo Credentials Box */}
            <div className="mt-7 rounded-2xl border border-beige-200 bg-cream-50/80 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-espresso-700">
                Quick-Fill Seeded {isAdminTab ? "Admin" : "Customer"} Demo Credentials
              </p>
              <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                {DEMO_ACCOUNTS[roleTab].map((acct) => (
                  <button
                    key={acct.email}
                    type="button"
                    onClick={() => handleFillDemo(acct)}
                    className="flex flex-col items-start rounded-xl border border-beige-300 bg-white px-3.5 py-2.5 text-left transition hover:border-caramel-500 hover:shadow-xs"
                  >
                    <span className="text-xs font-semibold text-espresso-900">{acct.label}</span>
                    <span className="mt-0.5 font-mono text-[11px] text-espresso-muted">
                      {acct.email}
                    </span>
                    <span className="font-mono text-[11px] text-caramel-700">
                      Pass: {acct.password}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
