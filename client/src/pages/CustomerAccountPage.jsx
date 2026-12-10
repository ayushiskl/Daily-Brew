import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  Coffee,
  LogOut,
  Package,
  Phone,
  ShieldCheck,
  ShoppingBag,
  User,
} from "lucide-react";
import { StorefrontLayout } from "../components/storefront/StorefrontLayout";
import { StatusBadge } from "../components/admin/StatusBadge";
import { useAuth } from "../context/AuthContext";
import { fetchMyOrders } from "../api/authApi";

export function CustomerAccountPage() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [ordersData, setOrdersData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchMyOrders()
      .then((res) => {
        if (active) setOrdersData(res);
      })
      .catch((err) => {
        if (active) setError(err?.message || "Could not load your orders right now.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <StorefrontLayout>
      <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Profile Header Card */}
        <div className="flex flex-col justify-between gap-6 rounded-3xl border border-beige-200 bg-white p-6 shadow-card sm:flex-row sm:items-center sm:p-8">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-espresso-900 text-caramel-200">
              {isAdmin ? (
                <ShieldCheck className="h-7 w-7" aria-hidden="true" />
              ) : (
                <User className="h-7 w-7" aria-hidden="true" />
              )}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-serif text-2xl font-bold text-espresso-900 sm:text-3xl">
                  {user?.name}
                </h1>
                <span className="rounded-full bg-caramel-100 px-3 py-0.5 text-xs font-semibold uppercase tracking-wide text-espresso-900">
                  {user?.role === "admin" ? "Admin Account" : "Customer Account"}
                </span>
              </div>
              <p className="mt-1 font-mono text-xs text-espresso-muted">{user?.email}</p>
              {user?.phone && (
                <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-espresso-700">
                  <Phone className="h-3.5 w-3.5 text-caramel-600" aria-hidden="true" />
                  <span>Linked Phone: {user.phone}</span>
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {isAdmin ? (
              <Link
                to="/admin/dashboard"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-espresso-900 px-4 text-xs font-semibold text-cream-50 hover:bg-espresso-800"
              >
                <ShieldCheck className="h-4 w-4 text-caramel-300" aria-hidden="true" />
                <span>Open Admin Support Portal</span>
              </Link>
            ) : (
              <Link
                to="/login?role=admin"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-beige-300 bg-cream-50 px-4 text-xs font-semibold text-espresso-900 hover:border-espresso-900"
              >
                <ShieldCheck className="h-4 w-4 text-caramel-600" aria-hidden="true" />
                <span>Switch to Admin Login</span>
              </Link>
            )}

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 text-xs font-semibold text-red-800 hover:bg-red-100"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Orders Section */}
        <div className="mt-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-serif text-2xl font-bold text-espresso-900">
                My Daily Brew Orders
              </h2>
              <p className="mt-0.5 text-xs text-espresso-muted">
                Orders linked to your account phone number, sorted newest first.
              </p>
            </div>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 rounded-full bg-caramel-500 px-4 py-2 text-xs font-semibold text-espresso-950 hover:bg-caramel-400"
            >
              <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Shop Coffee</span>
            </Link>
          </div>

          {loading ? (
            <div className="mt-5 rounded-2xl border border-beige-200 bg-white p-8 text-center text-sm text-espresso-muted">
              Loading your orders...
            </div>
          ) : error ? (
            <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">
              {error}
            </div>
          ) : !ordersData?.orders?.length ? (
            <div className="mt-5 rounded-2xl border border-beige-200 bg-white p-10 text-center">
              <Coffee className="mx-auto h-8 w-8 text-caramel-500" aria-hidden="true" />
              <h3 className="mt-3 font-serif text-lg font-bold text-espresso-900">
                No orders linked to this account yet
              </h3>
              <p className="mt-1 text-xs text-espresso-muted">
                {user?.phone
                  ? `No orders were found under phone ${user.phone}.`
                  : "Sign in with a seeded customer like asha@dailybrew.in or register with a phone number to see linked orders."}
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {ordersData.orders.map((order) => (
                <div
                  key={order.orderId}
                  className="rounded-2xl border border-beige-200 bg-white p-5 shadow-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <Package className="h-4 w-4 text-caramel-600" aria-hidden="true" />
                        <span className="font-mono text-sm font-bold text-espresso-900">
                          {order.orderId}
                        </span>
                        <StatusBadge status={order.status} />
                        {order.flags?.delayedShipment && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
                            <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                            <span>Delayed ({order.ageDays}d)</span>
                          </span>
                        )}
                      </div>
                      <p className="mt-2 text-sm font-medium text-espresso-900">{order.items}</p>
                      <p className="mt-1 text-xs text-espresso-muted">
                        Placed{" "}
                        {new Date(order.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                        {order.courier ? ` · ${order.courier}` : " · Preparing dispatch"}
                        {order.awb ? ` · AWB ${order.awb}` : ""}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-serif text-lg font-bold text-espresso-900">
                        ₹{order.total}
                      </p>
                      <p className="text-[11px] text-espresso-muted">
                        Pincode {order.pincode || "—"}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </StorefrontLayout>
  );
}
