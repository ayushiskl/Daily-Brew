import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  AlertTriangle,
  Check,
  Copy,
  Mail,
  MessageCircle,
  Package,
  RotateCcw,
  Save,
  User,
} from "lucide-react";
import {
  fetchTickets,
  logSimulatedTicketReply,
} from "../../api/ticketsApi";
import { formatINR } from "../../utils/formatters";
import { AdminLayout } from "../../components/admin/AdminLayout";
import { StatusBadge } from "../../components/admin/StatusBadge";
import { EmptyState } from "../../components/admin/EmptyState";
import { LoadingSkeleton } from "../../components/admin/LoadingSkeleton";
import { Button } from "../../components/ui/Button";

const QUEUE_TABS = [
  { key: "open", label: "Open Tickets" },
  { key: "flagged", label: "Flagged Only" },
  { key: "resolved", label: "Resolved" },
  { key: "all", label: "All" },
];

export function AdminTicketsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTicketId = searchParams.get("ticketId");

  const [queueTab, setQueueTab] = useState("open");
  const [tickets, setTickets] = useState([]);
  const [meta, setMeta] = useState({ total: 0 });
  const [selectedId, setSelectedId] = useState(initialTicketId || null);

  const [replyDraft, setReplyDraft] = useState("");
  const [resolveOnSave, setResolveOnSave] = useState(false);
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadTickets = () => {
    setLoading(true);
    setError("");

    const params =
      queueTab === "flagged"
        ? { status: "open", flaggedOnly: "true", limit: 100 }
        : { status: queueTab, limit: 100 };

    fetchTickets(params)
      .then((res) => {
        const items = res.data || [];
        setTickets(items);
        setMeta(res.meta || { total: items.length });

        if (items.length > 0) {
          const match = items.find((t) => t.ticketId === selectedId);
          const nextSelected = match ? match.ticketId : items[0].ticketId;
          setSelectedId(nextSelected);
        } else {
          setSelectedId(null);
        }
      })
      .catch((err) => {
        setTickets([]);
        setError(err.message || "Unable to load support tickets from MongoDB.");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadTickets();
  }, [queueTab]);

  const selectedTicket = tickets.find((t) => t.ticketId === selectedId) || null;

  useEffect(() => {
    if (selectedTicket) {
      setReplyDraft(selectedTicket.suggestedReply || "");
      setResolveOnSave(false);
      setSaveNotice("");
      setCopied(false);
    }
  }, [selectedTicket?.ticketId]);

  const handleSelectTicket = (ticketId) => {
    setSelectedId(ticketId);
    setSearchParams({ ticketId });
  };

  const handleCopyReply = async () => {
    if (!replyDraft.trim()) return;
    try {
      await navigator.clipboard.writeText(replyDraft);
    } catch {
      // ignore clipboard restrictions
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSimulatedLogReply = async () => {
    if (!selectedTicket || !replyDraft.trim() || saving) return;
    setSaving(true);
    setSaveNotice("");
    try {
      const updated = await logSimulatedTicketReply(selectedTicket.ticketId, {
        replyText: replyDraft.trim(),
        sentBy: "Support Agent (Internal Simulation)",
        resolve: resolveOnSave,
      });
      setSaveNotice(
        resolveOnSave
          ? "Simulated internal reply logged and ticket marked resolved in MongoDB (no external WhatsApp/email transmitted)."
          : "Simulated internal reply logged in MongoDB (no external WhatsApp/email transmitted)."
      );
      setTickets((prev) =>
        prev.map((t) => (t.ticketId === updated.ticketId ? updated : t))
      );
      if (resolveOnSave && queueTab === "open") {
        loadTickets();
      }
    } catch (err) {
      setSaveNotice(err.message || "Could not log simulated reply.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout
      title="Support Tickets"
      subtitle="Open tickets linked to latest orders, operational flags, and editable status-based suggested replies"
    >
      {/* Queue Filter Bar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {QUEUE_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setQueueTab(tab.key)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                queueTab === tab.key
                  ? "bg-espresso-900 text-cream-50"
                  : "border border-beige-300 bg-white text-espresso-800 hover:border-caramel-500"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs text-espresso-muted font-mono">
          <span>{meta.total} ticket(s)</span>
          {meta.flaggedRepeatCustomers > 0 && (
            <StatusBadge tone="danger">
              {meta.flaggedRepeatCustomers} Repeat-Ticket Flag(s)
            </StatusBadge>
          )}
          {meta.flaggedDelayedOrders > 0 && (
            <StatusBadge tone="danger">
              {meta.flaggedDelayedOrders} Delayed-Order Flag(s)
            </StatusBadge>
          )}
        </div>
      </div>

      {error ? (
        <EmptyState
          tone="error"
          title="Could Not Load Support Tickets"
          description={error}
          actionLabel="Retry"
          onAction={loadTickets}
        />
      ) : loading ? (
        <LoadingSkeleton rows={6} />
      ) : tickets.length === 0 ? (
        <EmptyState
          title="No Tickets in This View"
          description="Switch filter tabs above to view other tickets."
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Pane: Open Ticket List */}
          <div className="space-y-2.5 lg:col-span-5 lg:max-h-[760px] lg:overflow-y-auto lg:pr-1">
            {tickets.map((ticket) => {
              const isSelected = ticket.ticketId === selectedId;
              const isWhatsapp = ticket.channel === "whatsapp";

              return (
                <button
                  key={ticket.ticketId}
                  type="button"
                  onClick={() => handleSelectTicket(ticket.ticketId)}
                  className={`w-full rounded-panel border p-4 text-left transition ${
                    isSelected
                      ? "border-caramel-500 bg-white shadow-card"
                      : "border-beige-200 bg-white/80 hover:border-beige-300 hover:bg-white"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`flex h-6 w-6 items-center justify-center rounded-full ${
                          isWhatsapp
                            ? "bg-status-successBg text-status-success"
                            : "bg-status-infoBg text-status-info"
                        }`}
                      >
                        {isWhatsapp ? (
                          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </span>
                      <span className="font-mono text-xs font-bold text-espresso-900">
                        {ticket.ticketId}
                      </span>
                      <StatusBadge tone={ticket.status} className="capitalize text-[10px]">
                        {ticket.status}
                      </StatusBadge>
                    </div>
                    <span className="font-mono text-[11px] text-espresso-muted">
                      {new Date(ticket.createdAt).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                      })}
                    </span>
                  </div>

                  <p className="mt-2 text-xs font-semibold text-espresso-900">
                    {ticket.customer?.name || "Unknown Customer"}{" "}
                    <span className="font-mono font-normal text-espresso-muted">
                      · {ticket.customerPhone}
                    </span>
                  </p>

                  <p className="mt-1 line-clamp-2 text-xs text-espresso-muted">
                    &ldquo;{ticket.message}&rdquo;
                  </p>

                  {/* Flags on Queue Card */}
                  {(ticket.flags.hasMultipleOpenTickets ||
                    ticket.flags.hasDelayedOrder ||
                    ticket.flags.missingOrder) && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {ticket.flags.hasMultipleOpenTickets && (
                        <StatusBadge tone="danger" className="text-[10px]">
                          &gt;1 Open ({ticket.flags.openTicketCount})
                        </StatusBadge>
                      )}
                      {ticket.flags.hasDelayedOrder && (
                        <StatusBadge tone="danger" className="text-[10px]">
                          Delayed Shipment &gt;7d
                        </StatusBadge>
                      )}
                      {ticket.flags.missingOrder && (
                        <StatusBadge tone="warning" className="text-[10px]">
                          No Order Found
                        </StatusBadge>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Right Pane: Selected Ticket Workspace */}
          {selectedTicket && (
            <div className="space-y-4 lg:col-span-7">
              {/* Operational Warnings */}
              {(selectedTicket.flags.hasMultipleOpenTickets ||
                selectedTicket.flags.hasDelayedOrder) && (
                <div className="space-y-2">
                  {selectedTicket.flags.hasMultipleOpenTickets && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-panel border border-rose-300 bg-status-dangerBg px-4 py-3 text-xs text-status-danger"
                    >
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>
                        <strong>Multiple Open Tickets Warning:</strong> This customer currently
                        has <strong>{selectedTicket.flags.openTicketCount}</strong> open tickets.
                        Review and resolve all threads together.
                      </span>
                    </div>
                  )}
                  {selectedTicket.flags.hasDelayedOrder && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-panel border border-rose-300 bg-status-dangerBg px-4 py-3 text-xs text-status-danger"
                    >
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>
                        <strong>Delayed Shipment Warning:</strong> This customer has a shipped
                        order older than 7 days that is still not delivered.
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Customer & Ticket Message Card */}
              <div className="rounded-panel border border-beige-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-cream-100 text-espresso-900">
                      <User className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h2 className="font-serif text-xl font-bold text-espresso-900">
                        {selectedTicket.customer?.name || "Unregistered Customer"}
                      </h2>
                      <p className="font-mono text-xs text-espresso-muted">
                        {selectedTicket.customerPhone} · Ticket {selectedTicket.ticketId} · via{" "}
                        <span className="uppercase">{selectedTicket.channel}</span>
                      </p>
                    </div>
                  </div>
                  <Link
                    to={`/admin/orders?q=${encodeURIComponent(selectedTicket.customerPhone)}`}
                    className="text-xs font-semibold text-caramel-600 hover:text-espresso-900"
                  >
                    View all orders →
                  </Link>
                </div>

                <div className="mt-4 rounded-xl border border-beige-200 bg-cream-50 p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-espresso-muted">
                    Customer Message
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-espresso-900">
                    &ldquo;{selectedTicket.message}&rdquo;
                  </p>
                </div>
              </div>

              {/* Latest Customer Order Card */}
              <div className="rounded-panel border border-beige-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 font-serif text-lg font-semibold text-espresso-900">
                    <Package className="h-4 w-4 text-caramel-600" aria-hidden="true" />
                    <span>Latest Customer Order</span>
                  </h3>
                  {selectedTicket.latestOrder && (
                    <StatusBadge
                      tone={selectedTicket.latestOrder.status}
                      className="capitalize"
                    >
                      {selectedTicket.latestOrder.status}
                    </StatusBadge>
                  )}
                </div>

                {!selectedTicket.latestOrder ? (
                  <p className="mt-3 rounded-xl border border-dashed border-amber-300 bg-status-warningBg px-4 py-3 text-xs text-status-warning">
                    No order record was found in MongoDB for phone number{" "}
                    <span className="font-mono font-semibold">
                      {selectedTicket.customerPhone}
                    </span>
                    . The suggested reply below prompts the customer for their Order ID.
                  </p>
                ) : (
                  <div className="mt-3 grid grid-cols-2 gap-3 rounded-xl border border-beige-200 bg-cream-50 p-4 text-xs sm:grid-cols-4">
                    <div>
                      <p className="text-espresso-muted">Order ID</p>
                      <p className="mt-0.5 font-mono font-bold text-espresso-900">
                        {selectedTicket.latestOrder.orderId}
                      </p>
                    </div>
                    <div>
                      <p className="text-espresso-muted">Date</p>
                      <p className="mt-0.5 font-mono font-medium text-espresso-900">
                        {new Date(selectedTicket.latestOrder.createdAt).toLocaleDateString(
                          "en-IN",
                          { day: "2-digit", month: "short", year: "numeric" }
                        )}{" "}
                        ({selectedTicket.latestOrder.daysSinceOrder}d)
                      </p>
                    </div>
                    <div>
                      <p className="text-espresso-muted">Courier &amp; AWB</p>
                      <p className="mt-0.5 font-mono text-espresso-900">
                        {selectedTicket.latestOrder.courier || "Not assigned"}
                        {selectedTicket.latestOrder.awb
                          ? ` · ${selectedTicket.latestOrder.awb}`
                          : ""}
                      </p>
                    </div>
                    <div>
                      <p className="text-espresso-muted">Items &amp; Total</p>
                      <p className="mt-0.5 font-medium text-espresso-900">
                        {selectedTicket.latestOrder.items} (
                        <span className="font-mono font-bold">
                          {formatINR(selectedTicket.latestOrder.total)}
                        </span>
                        )
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Editable Suggested Reply Composer */}
              <div className="rounded-panel border border-beige-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-serif text-lg font-semibold text-espresso-900">
                      Editable Suggested Reply
                    </h3>
                    <p className="text-xs text-espresso-muted">
                      Auto-generated from latest order status (
                      <span className="font-mono">
                        {selectedTicket.latestOrder?.status || "missing_order"}
                      </span>
                      ). Edit freely before copying or logging internally.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setReplyDraft(selectedTicket.suggestedReply || "")}
                    className="inline-flex items-center gap-1 text-xs font-medium text-espresso-muted hover:text-espresso-900"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reset Template</span>
                  </button>
                </div>

                <label htmlFor="ticket-reply-textarea" className="sr-only">
                  Editable suggested reply
                </label>
                <textarea
                  id="ticket-reply-textarea"
                  rows={5}
                  value={replyDraft}
                  onChange={(e) => setReplyDraft(e.target.value)}
                  className="mt-3 w-full rounded-xl border border-beige-300 bg-cream-50/40 p-3.5 text-sm leading-relaxed text-espresso-900 focus:border-caramel-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-caramel-500/25"
                />

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <label className="inline-flex items-center gap-2 text-xs text-espresso-800">
                    <input
                      type="checkbox"
                      checked={resolveOnSave}
                      onChange={(e) => setResolveOnSave(e.target.checked)}
                      className="h-4 w-4 rounded border-beige-300 accent-espresso-900"
                    />
                    <span>Mark ticket resolved internally</span>
                  </label>

                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline" size="sm" onClick={handleCopyReply}>
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-status-success" />
                          <span>Copied Reply!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy Reply</span>
                        </>
                      )}
                    </Button>

                    <Button
                      variant="primary"
                      size="sm"
                      loading={saving}
                      onClick={handleSimulatedLogReply}
                    >
                      <Save className="h-3.5 w-3.5" />
                      <span>Log Simulated Internal Reply</span>
                    </Button>
                  </div>
                </div>

                <p className="mt-3 rounded-lg bg-cream-100/80 px-3 py-2 text-[11px] text-espresso-muted">
                  <strong>Internal Simulation Notice:</strong> Logging a reply saves your edited
                  text and optional resolved status inside Daily Brew&apos;s MongoDB ticket record
                  only. It does <strong>not</strong> send an actual WhatsApp message or external email.
                </p>

                {saveNotice && (
                  <p
                    role="status"
                    className="mt-2.5 text-xs font-medium text-status-success"
                  >
                    {saveNotice}
                  </p>
                )}

                {selectedTicket.replies?.length > 0 && (
                  <div className="mt-5 border-t border-beige-200 pt-4">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-espresso-muted">
                      Internal Logged Replies ({selectedTicket.replies.length})
                    </h4>
                    <div className="mt-2.5 space-y-2.5">
                      {selectedTicket.replies.map((rep, idx) => (
                        <div
                          key={idx}
                          className="rounded-xl border border-beige-200 bg-cream-50 p-3 text-xs"
                        >
                          <div className="flex items-center justify-between text-[11px] text-espresso-muted">
                            <span className="font-semibold text-espresso-800">
                              {rep.sentBy}
                            </span>
                            <span className="font-mono">
                              {new Date(rep.sentAt).toLocaleString("en-IN")}
                            </span>
                          </div>
                          <p className="mt-1.5 whitespace-pre-line text-espresso-900">
                            {rep.body}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </AdminLayout>
  );
}
