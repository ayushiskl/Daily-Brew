import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AlertTriangle, ChevronLeft, ChevronRight, UserCheck } from "lucide-react";
import { fetchOrders, searchOrders } from "../../api/ordersApi";
import { useDebounce } from "../../hooks/useDebounce";
import { formatINR } from "../../utils/formatters";
import { AdminLayout } from "../../components/admin/AdminLayout";
import { SearchInput } from "../../components/admin/SearchInput";
import { StatusBadge } from "../../components/admin/StatusBadge";
import { DataTable } from "../../components/admin/DataTable";
import { EmptyState } from "../../components/admin/EmptyState";
import { Button } from "../../components/ui/Button";

const STATUS_TABS = [
  { key: "all", label: "All Orders" },
  { key: "delayed", label: "Delayed (>7d Shipped)" },
  { key: "packed", label: "Packed" },
  { key: "shipped", label: "Shipped" },
  { key: "delivered", label: "Delivered" },
  { key: "returned", label: "Returned" },
];

const SEARCH_MODES = [
  { key: "q", label: "Auto (Phone / ID / AWB)" },
  { key: "phone", label: "Phone" },
  { key: "orderId", label: "Order ID" },
  { key: "awb", label: "AWB" },
];

const SAMPLE_SEARCHES = [
  { label: "Asha R (9876500011)", value: "9876500011", mode: "phone" },
  { label: "Order DB10231", value: "DB10231", mode: "orderId" },
  { label: "AWB DL883201", value: "DL883201", mode: "awb" },
  { label: "Meera S (DB10234)", value: "DB10234", mode: "orderId" },
];

export function AdminOrdersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQ = searchParams.get("q") || "";
  const initialDelayed = searchParams.get("delayedOnly") === "true";

  const [searchText, setSearchText] = useState(initialQ);
  const [searchMode, setSearchMode] = useState("q");
  const debouncedSearch = useDebounce(searchText, 300);

  const [statusTab, setStatusTab] = useState(initialDelayed ? "delayed" : "all");
  const [page, setPage] = useState(1);

  const [searchResult, setSearchResult] = useState(null);
  const [listRows, setListRows] = useState([]);
  const [listMeta, setListMeta] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const qParam = searchParams.get("q");
    if (qParam && qParam !== searchText) {
      setSearchText(qParam);
      setSearchMode("q");
    }
  }, [searchParams]);

  const trimmedSearch = debouncedSearch.trim();
  const phoneDigits = trimmedSearch.replace(/\D/g, "");
  const isSearching =
    searchMode === "phone"
      ? phoneDigits.length >= 10
      : searchMode === "awb"
      ? trimmedSearch.length >= 3
      : trimmedSearch.length >= 2;
  const isPartialSearchHint =
    trimmedSearch.length > 0 && !isSearching;

  const loadData = () => {
    setLoading(true);
    setError("");

    if (isSearching) {
      const params = { [searchMode]: debouncedSearch.trim() };
      searchOrders(params)
        .then((res) => {
          setSearchResult(res.data);
          setListRows([]);
        })
        .catch((err) => {
          setSearchResult(null);
          setError(err.message || "Order search failed.");
        })
        .finally(() => setLoading(false));
    } else {
      setSearchResult(null);
      const params = {
        page,
        limit: 25,
        ...(statusTab === "delayed"
          ? { delayedOnly: "true" }
          : statusTab !== "all"
          ? { status: statusTab }
          : {}),
      };
      fetchOrders(params)
        .then((res) => {
          setListRows(res.data || []);
          setListMeta(res.meta || { total: 0, page: 1, totalPages: 1 });
        })
        .catch((err) => {
          setListRows([]);
          setError(err.message || "Failed to load orders from MongoDB.");
        })
        .finally(() => setLoading(false));
    }
  };

  useEffect(() => {
    loadData();
  }, [debouncedSearch, searchMode, statusTab, page]);

  const columns = [
    {
      key: "orderId",
      label: "Order ID",
      render: (row) => (
        <div className="flex flex-col gap-1">
          <span className="font-mono text-xs font-bold text-espresso-900">
            {row.orderId}
          </span>
          {row.isMatchedOrder && (
            <StatusBadge tone="warning" className="w-fit text-[10px]">
              Matched
            </StatusBadge>
          )}
        </div>
      ),
    },
    {
      key: "customer",
      label: "Customer",
      render: (row) => (
        <div>
          <p className="font-medium text-espresso-900">{row.customerName}</p>
          <p className="font-mono text-xs text-espresso-muted">{row.customerPhone}</p>
        </div>
      ),
    },
    {
      key: "createdAt",
      label: "Order Date",
      render: (row) => (
        <div className="whitespace-nowrap">
          <p className="font-mono text-xs text-espresso-900">
            {new Date(row.createdAt).toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}
          </p>
          <p className="text-[11px] text-espresso-muted">
            {row.daysSinceOrder}d ago
          </p>
        </div>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (row) => (
        <StatusBadge tone={row.status} className="capitalize">
          {row.status}
        </StatusBadge>
      ),
    },
    {
      key: "logistics",
      label: "Courier & AWB",
      render: (row) =>
        row.courier || row.awb ? (
          <div>
            <p className="text-xs font-medium text-espresso-900">
              {row.courier || "Pending courier"}
            </p>
            <p className="font-mono text-[11px] text-espresso-muted">
              {row.awb || "Not assigned yet"}
            </p>
          </div>
        ) : (
          <span className="text-xs italic text-espresso-muted">Not assigned yet</span>
        ),
    },
    {
      key: "items",
      label: "Items & Total",
      render: (row) => (
        <div>
          <p className="text-xs text-espresso-900">{row.items}</p>
          <p className="mt-0.5 font-mono text-xs font-bold text-espresso-900">
            {formatINR(row.total)}
          </p>
        </div>
      ),
    },
    {
      key: "flags",
      label: "Flags",
      render: (row) =>
        row.isDelayed ? (
          <StatusBadge tone="danger">
            <AlertTriangle className="h-3 w-3" aria-hidden="true" />
            Delayed ({row.daysSinceOrder}d)
          </StatusBadge>
        ) : (
          <span className="text-xs text-espresso-muted">—</span>
        ),
    },
  ];

  const displayedOrders = isSearching ? searchResult?.orders || [] : listRows;

  return (
    <AdminLayout
      title="Order Management"
      subtitle="Search by Phone, Order ID, or AWB — resolves full customer order history newest first"
    >
      {/* Search Controls */}
      <div className="rounded-panel border border-beige-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-3 md:flex-row">
          <select
            value={searchMode}
            onChange={(e) => setSearchMode(e.target.value)}
            aria-label="Search field"
            className="min-h-[42px] rounded-[10px] border border-beige-300 bg-cream-50 px-3 text-xs font-semibold text-espresso-900 focus:border-caramel-500 focus:outline-none md:w-52"
          >
            {SEARCH_MODES.map((m) => (
              <option key={m.key} value={m.key}>
                {m.label}
              </option>
            ))}
          </select>

          <SearchInput
            value={searchText}
            onChange={(val) => {
              setSearchText(val);
              if (!val) setSearchParams({});
            }}
            placeholder="Type phone (9876500011), Order ID (DB10231), or AWB (DL883201)..."
            ariaLabel="Search customer orders"
            className="flex-1"
          />
        </div>

        {isPartialSearchHint && (
          <p className="mt-2 text-xs text-caramel-600">
            {searchMode === "phone"
              ? "Enter all 10 digits to search by phone number (e.g. 9876500011)."
              : searchMode === "awb"
              ? "Enter at least 3 characters to search by AWB."
              : "Enter at least 2 characters to search."}
          </p>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-espresso-muted">
            Quick Fill:
          </span>
          {SAMPLE_SEARCHES.map((s) => (
            <button
              key={s.label}
              type="button"
              onClick={() => {
                setSearchMode(s.mode);
                setSearchText(s.value);
              }}
              className="rounded-full border border-beige-200 bg-cream-50 px-2.5 py-1 font-mono text-[11px] text-espresso-800 transition hover:border-caramel-500 hover:bg-cream-100"
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Resolved Customer Strip (Shown on Search Match) */}
      {isSearching && searchResult?.found && searchResult.customer && (
        <div className="mt-5 rounded-panel border border-caramel-500/40 bg-cream-100/80 p-4 shadow-sm sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-espresso-900 text-caramel-200">
                <UserCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-serif text-xl font-bold text-espresso-900">
                    {searchResult.customer.name}
                  </h2>
                  <span className="font-mono text-xs text-espresso-700">
                    {searchResult.customer.phone}
                  </span>
                  <StatusBadge tone="info">
                    Matched via {searchResult.matchedBy}
                  </StatusBadge>
                </div>
                <p className="mt-0.5 text-xs text-espresso-muted">
                  Showing all {searchResult.summary.totalOrders} order(s) for this customer,
                  sorted newest first.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {searchResult.summary.delayedOrdersCount > 0 && (
                <StatusBadge tone="danger">
                  <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                  {searchResult.summary.delayedOrdersCount} Delayed Shipment(s) &gt;7d
                </StatusBadge>
              )}
              {searchResult.summary.hasMultipleOpenTickets && (
                <StatusBadge tone="danger">
                  {searchResult.summary.openTicketCount} Open Tickets (&gt;1 Flag)
                </StatusBadge>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Filter Tabs (Browse Mode when not actively searching) */}
      {!isSearching && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setStatusTab(tab.key);
                  setPage(1);
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  statusTab === tab.key
                    ? "bg-espresso-900 text-cream-50"
                    : "border border-beige-300 bg-white text-espresso-800 hover:border-caramel-500"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <span className="font-mono text-xs text-espresso-muted">
            {listMeta.total.toLocaleString("en-IN")} orders
          </span>
        </div>
      )}

      {/* Table / Error / Empty State */}
      <div className="mt-4">
        {error ? (
          <EmptyState
            tone="error"
            title="Could Not Load Orders"
            description={error}
            actionLabel="Retry"
            onAction={loadData}
          />
        ) : isSearching && !loading && searchResult && !searchResult.found ? (
          <EmptyState
            title="No Matching Customer or Order"
            description={`No record matched "${debouncedSearch}". Verify the 10-digit phone number, Order ID (e.g. DB10231), or AWB (e.g. DL883201).`}
            actionLabel="Clear Search"
            onAction={() => setSearchText("")}
          />
        ) : (
          <DataTable
            columns={columns}
            rows={displayedOrders}
            loading={loading}
            rowKey={(row) => row.orderId}
            getRowClassName={(row) =>
              row.isDelayed
                ? "bg-rose-50/45"
                : row.isMatchedOrder
                ? "bg-caramel-200/20"
                : ""
            }
            emptyTitle="No Orders Found"
            emptyDescription="No orders match the current filter."
          />
        )}
      </div>

      {/* Pagination in Browse Mode */}
      {!isSearching && !error && listMeta.totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between">
          <span className="font-mono text-xs text-espresso-muted">
            Page {listMeta.page} of {listMeta.totalPages}
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Prev</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= listMeta.totalPages}
              onClick={() => setPage((p) => Math.min(listMeta.totalPages, p + 1))}
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
