import { EmptyState } from "./EmptyState";
import { LoadingSkeleton } from "./LoadingSkeleton";

export function DataTable({
  columns = [],
  rows = [],
  loading = false,
  emptyTitle = "No records found",
  emptyDescription = "Adjust your filters or search criteria.",
  rowKey,
  getRowClassName,
}) {
  if (loading) {
    return <LoadingSkeleton rows={5} />;
  }

  if (!rows.length) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div className="overflow-hidden rounded-panel border border-beige-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-beige-200 text-left text-sm">
          <thead className="bg-cream-100/75">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className={`whitespace-nowrap px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-espresso-muted ${
                    col.headerClassName || ""
                  }`}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-beige-200/80 bg-white">
            {rows.map((row, idx) => (
              <tr
                key={rowKey ? rowKey(row, idx) : idx}
                className={`transition hover:bg-cream-50/70 ${
                  getRowClassName ? getRowClassName(row) : ""
                }`}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-4 py-3.5 align-top text-espresso-900 ${
                      col.cellClassName || ""
                    }`}
                  >
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
