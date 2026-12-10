import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  MessageSquareWarning,
  Package,
  RefreshCw,
  ShoppingBag,
  Users,
} from "lucide-react";
import { fetchAdminOverview } from "../../api/dashboardApi";
import { AdminLayout } from "../../components/admin/AdminLayout";
import { MetricCard } from "../../components/admin/MetricCard";
import { ComparisonBarChart } from "../../components/admin/ComparisonBarChart";
import { StatusBadge } from "../../components/admin/StatusBadge";
import { EmptyState } from "../../components/admin/EmptyState";
import { LoadingSkeleton } from "../../components/admin/LoadingSkeleton";
import { Button } from "../../components/ui/Button";

export function AdminDashboardPage() {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOverview = () => {
    setLoading(true);
    setError("");
    fetchAdminOverview()
      .then((data) => setOverview(data))
      .catch((err) => {
        setOverview(null);
        setError(err.message || "Unable to fetch dashboard metrics from MongoDB.");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOverview();
  }, []);

  const kpis = overview?.kpis;
  const statuses = overview?.ordersByStatus;
  const aiSummary = overview?.aiBenchmarkSummary;

  const orderStatusChartItems = statuses
    ? [
        {
          label: "Delivered",
          value: statuses.delivered,
          barClassName: "bg-status-success",
        },
        {
          label: "Shipped (In Transit)",
          value: statuses.shipped,
          barClassName: "bg-status-info",
        },
        {
          label: "Packed (Awaiting Pickup)",
          value: statuses.packed,
          barClassName: "bg-status-warning",
        },
        {
          label: "Returned (RTO)",
          value: statuses.returned,
          barClassName: "bg-status-danger",
        },
      ]
    : [];

  return (
    <AdminLayout
      title="Operations Dashboard"
      subtitle="Live MongoDB order telemetry, support escalations, and Brew Buddy AI metrics"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-espresso-muted">
          {overview?.evaluatedAt
            ? `Live snapshot evaluated at ${new Date(overview.evaluatedAt).toLocaleString("en-IN")}`
            : "Loading live operational snapshot..."}
        </p>
        <Button variant="ghost" size="sm" onClick={loadOverview} loading={loading}>
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Refresh Metrics</span>
        </Button>
      </div>

      {error ? (
        <EmptyState
          tone="error"
          title="Could Not Load Dashboard Metrics"
          description={error}
          actionLabel="Retry"
          onAction={loadOverview}
        />
      ) : (
        <>
          {/* Live KPI Cards — Zero Hardcoded Metrics */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <MetricCard
              loading={loading}
              label="Total Orders"
              value={kpis ? kpis.totalOrders.toLocaleString("en-IN") : "—"}
              subtext={
                kpis
                  ? `${kpis.totalCustomers} unique customers indexed in MongoDB`
                  : ""
              }
              icon={Package}
            />
            <MetricCard
              loading={loading}
              label="Delayed Shipments (>7d)"
              value={kpis ? kpis.delayedShipmentsCount : "—"}
              subtext="Shipped > 7 days ago and still not delivered"
              icon={AlertTriangle}
              tone={kpis?.delayedShipmentsCount > 0 ? "danger" : "success"}
            />
            <MetricCard
              loading={loading}
              label="Open Support Tickets"
              value={kpis ? kpis.openTicketsCount : "—"}
              subtext={
                kpis
                  ? `${kpis.resolvedTicketsCount} resolved · ${kpis.repeatTicketCustomersCount} customers with >1 open ticket`
                  : ""
              }
              icon={MessageSquareWarning}
              tone={kpis?.repeatTicketCustomersCount > 0 ? "warning" : "default"}
            />
            <MetricCard
              loading={loading}
              label="Repeat-Ticket Customers"
              value={kpis ? kpis.repeatTicketCustomersCount : "—"}
              subtext="Customers flagged with more than 1 open ticket"
              icon={Users}
              tone={kpis?.repeatTicketCustomersCount > 0 ? "danger" : "default"}
            />
            <MetricCard
              loading={loading}
              label="Brew Buddy Optimization"
              value={
                aiSummary?.inputTokenReductionPct !== null &&
                aiSummary?.inputTokenReductionPct !== undefined
                  ? `-${aiSummary.inputTokenReductionPct}% tokens`
                  : aiSummary?.llmCallsAvoided !== null &&
                    aiSummary?.llmCallsAvoided !== undefined
                  ? `${aiSummary.llmCallsAvoided} LLM calls avoided`
                  : "No eval run"
              }
              subtext={
                aiSummary
                  ? aiSummary.measurementsComplete
                    ? `Cost savings: ${aiSummary.costReductionPct}% (${aiSummary.kbEntryCount} KB entries)`
                    : `Partial benchmark (${aiSummary.optimizedLlmCalls}/${aiSummary.baselineLlmCalls} LLM calls — awaiting live Gemini key)`
                  : "Run evaluation on /admin/evaluation"
              }
              icon={Bot}
              tone="accent"
            />
            <MetricCard
              loading={loading}
              label="Catalog & Active Offers"
              value={kpis ? `${kpis.totalProducts} SKUs` : "—"}
              subtext={
                kpis
                  ? `${kpis.activeOffersCount} date-gated offer(s) active right now`
                  : ""
              }
              icon={ShoppingBag}
            />
          </div>

          {/* Charts + Flagged Tickets Row */}
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <ComparisonBarChart
                title="Order Status Distribution"
                subtitle="Live counts aggregated directly from MongoDB orders collection"
                items={orderStatusChartItems}
                emptyMessage="Seed MongoDB to view order distribution."
              />

              <div className="mt-5 rounded-panel border border-beige-200 bg-white p-5 shadow-sm">
                <h3 className="font-serif text-lg font-semibold text-espresso-900">
                  Quick Operational Actions
                </h3>
                <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <Link
                    to="/admin/orders?delayedOnly=true"
                    className="flex items-center justify-between rounded-xl border border-beige-200 bg-cream-50 px-3.5 py-3 text-xs font-semibold text-espresso-900 transition hover:border-caramel-500"
                  >
                    <span>Inspect Delayed Orders</span>
                    <ArrowRight className="h-3.5 w-3.5 text-caramel-600" />
                  </Link>
                  <Link
                    to="/admin/tickets"
                    className="flex items-center justify-between rounded-xl border border-beige-200 bg-cream-50 px-3.5 py-3 text-xs font-semibold text-espresso-900 transition hover:border-caramel-500"
                  >
                    <span>Triage Open Tickets</span>
                    <ArrowRight className="h-3.5 w-3.5 text-caramel-600" />
                  </Link>
                  <Link
                    to="/admin/assistant"
                    className="flex items-center justify-between rounded-xl border border-beige-200 bg-cream-50 px-3.5 py-3 text-xs font-semibold text-espresso-900 transition hover:border-caramel-500"
                  >
                    <span>Test Brew Buddy AI</span>
                    <ArrowRight className="h-3.5 w-3.5 text-caramel-600" />
                  </Link>
                  <Link
                    to="/admin/evaluation"
                    className="flex items-center justify-between rounded-xl border border-beige-200 bg-cream-50 px-3.5 py-3 text-xs font-semibold text-espresso-900 transition hover:border-caramel-500"
                  >
                    <span>Review AI Benchmarks</span>
                    <ArrowRight className="h-3.5 w-3.5 text-caramel-600" />
                  </Link>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-panel border border-beige-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="font-serif text-lg font-semibold text-espresso-900">
                      Urgent Flagged Tickets
                    </h3>
                    <p className="text-xs text-espresso-muted">
                      Open tickets with repeat customer (&gt;1 open) or delayed shipment (&gt;7d) flags
                    </p>
                  </div>
                  <Link
                    to="/admin/tickets"
                    className="text-xs font-semibold text-caramel-600 hover:text-espresso-900"
                  >
                    View all →
                  </Link>
                </div>

                <div className="mt-4">
                  {loading ? (
                    <LoadingSkeleton rows={4} />
                  ) : !overview?.recentFlaggedTickets?.length ? (
                    <EmptyState
                      title="No Flagged Open Tickets"
                      description="All flagged customer escalations have been addressed."
                    />
                  ) : (
                    <div className="space-y-3">
                      {overview.recentFlaggedTickets.map((ticket) => (
                        <Link
                          key={ticket.ticketId}
                          to={`/admin/tickets?ticketId=${ticket.ticketId}`}
                          className="block rounded-xl border border-beige-200 bg-cream-50/50 p-3.5 transition hover:border-caramel-500 hover:bg-white"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs font-bold text-espresso-900">
                                {ticket.ticketId}
                              </span>
                              <span className="text-xs font-medium text-espresso-800">
                                {ticket.customer?.name || ticket.customerPhone}
                              </span>
                              <span className="font-mono text-[11px] text-espresso-muted">
                                ({ticket.customerPhone})
                              </span>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {ticket.flags.hasMultipleOpenTickets && (
                                <StatusBadge tone="danger">
                                  {ticket.flags.openTicketCount} Open Tickets
                                </StatusBadge>
                              )}
                              {ticket.flags.hasDelayedOrder && (
                                <StatusBadge tone="danger">Delayed &gt;7d</StatusBadge>
                              )}
                            </div>
                          </div>
                          <p className="mt-1.5 line-clamp-1 text-xs text-espresso-muted">
                            &ldquo;{ticket.message}&rdquo;
                          </p>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </AdminLayout>
  );
}
