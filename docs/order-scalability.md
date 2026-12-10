# Daily Brew — Part C Order Search & Support Scalability Analysis (`docs/order-scalability.md`)

> **Assignment Question**: *"If we had **1 lakh (100,000) orders**, would your search still be fast? Which data structure or database index would you use, and why?"*

---

## 1. Executive Answer

**Yes — search remains fast at 100,000 (1 lakh) orders** because Daily Brew never loads orders into Express memory and never performs full collection scans (`COLLSCAN`). Every Part C lookup (`orderId`, `awb`, `customerPhone` sorted newest-first, delayed `shipped > 7 days` scans, and open-ticket counts) is backed by an explicit **MongoDB WiredTiger B-tree index**, keeping lookup complexity at **$O(\log N + k)$** (where $N = 100{,}000$ orders and $k$ is the small number of orders belonging to one customer, typically `1–15`).

> **Measurement Honesty Note**: We have **verified actual MongoDB query execution plans (`explain("executionStats")`) on our seeded 1,000-order database** (see Section 3, reproducible via `node server/src/scripts/explainQueries.js`). We have **not** executed a synthetic 100,000-row load benchmark; all 100,000-order expectations below are analytical complexity and index-sizing projections based on those verified B-tree plans.

---

## 2. Database Indexing Strategy (Data Structures Used & Why)

MongoDB uses **balanced B-tree indexes** (`WiredTiger` storage engine). With 100,000 entries and typical B-tree fan-out (~100–500 keys per page), tree depth is only **3–4 levels**, meaning locating an exact `orderId`, `awb`, or `customerPhone` requires only a handful of page lookups rather than scanning 100,000 documents.

### 2.1 `orders` Collection (`server/src/models/Order.js`)

| Index Definition | Type | Purpose & Query Served |
|---|---|---|
| `{ orderId: 1 }` | Unique B-tree | Enforces zero duplicate order IDs (`E11000`) and serves `GET /api/orders/search?orderId=...` in $O(\log N)$ (`1` key, `1` doc examined). |
| `{ awb: 1 }` | **Sparse** B-tree | Serves `GET /api/orders/search?awb=...` in $O(\log N)$ while safely omitting `packed` orders that have no AWB yet (such as `DB10233`), keeping the index smaller and preventing duplicate-null collisions. |
| `{ customerPhone: 1, createdAt: -1 }` | Compound ESR B-tree | Follows MongoDB's **Equality → Sort → Range (ESR)** rule: jumps directly to a customer's phone slice AND walks keys in descending `createdAt` order, returning all customer orders **newest first with zero in-memory `SORT` stage**. |
| `{ customer: 1, createdAt: -1 }` | Compound Reference B-tree | Serves relational joins via `Customer._id` sorted newest-first without a blocking sort. |
| `{ status: 1, createdAt: 1 }` | Compound B-tree | Powers `GET /api/orders/flagged/delayed` (`status: "shipped"` and `createdAt < now - 7 days`) via a tight index range scan instead of scanning delivered orders. |

### 2.2 `customers` & `supporttickets` Collections

| Collection | Index Definition | Purpose |
|---|---|---|
| `customers` | `{ phone: 1 }` (`unique: true`) | Enforces one canonical customer record per normalized 10-digit phone and $O(\log N)$ customer lookup. |
| `supporttickets` | `{ ticketId: 1 }` (`unique: true`) | Prevents duplicate ticket IDs and serves `GET /api/tickets/:ticketId`. |
| `supporttickets` | `{ customerPhone: 1, status: 1 }` | Fast index-backed count/aggregation for the **`> 1` open ticket** repeat-customer flag. |
| `supporttickets` | `{ status: 1, createdAt: -1 }` | Serves the open ticket queue (`status: "open"`) pre-sorted newest-first. |
| `supporttickets` | `{ customer: 1, status: 1 }` | Supports customer-reference ticket lookups by status. |

---

## 3. Verified Query Execution Plans (Actual Run on 1,000 Seeded Orders)

Executed live against MongoDB `daily_brew` (`1,000` orders, `272` customers, `60` tickets) via `node server/src/scripts/explainQueries.js`:

| Query | Winning Plan Stages | Blocking In-Memory `SORT`? | Keys Examined | Docs Examined | Docs Returned | Measured Time (1k rows) |
|---|---|---|---:|---:|---:|---:|
| Order lookup by `orderId` (`DB10231`) | `FETCH` → `IXSCAN(orderId_1)` | **No** | `1` | `1` | `1` | `0 ms` |
| Order lookup by `awb` (`DL883201`) | `FETCH` → `IXSCAN(awb_1)` | **No** | `1` | `1` | `1` | `0 ms` |
| Customer orders newest-first (`9876500011`) | `FETCH` → `IXSCAN(customerPhone_1_createdAt_-1)` | **No** | `2` | `2` | `2` | `0 ms` |
| Delayed shipments (`shipped` & `> 7d`) | `FETCH` → `IXSCAN(status_1_createdAt_1)` | **No** | `69` | `69` | `69` | `0 ms` |
| Open tickets by phone (`9876500011`) | `FETCH` → `IXSCAN(customerPhone_1_status_1)` | **No** | `2` | `2` | `2` | `0 ms` |

### Why These Plans Scale Cleanly to 100,000 Orders
- **Selectivity ratio = `1:1`**: For every query above, `totalKeysExamined === totalDocsExamined === nReturned`. Growing $N$ by $100\times$ (from `1,000` to `100,000`) adds only ~1–2 B-tree levels ($\log_{100}(100{,}000) \approx 2.5$), keeping `totalDocsExamined` unchanged (`1` for Order ID / AWB, `k` for a customer's order history) and latency in the low single-digit millisecond range when indexes sit in WiredTiger RAM.
- **Estimated Index Footprint at 100,000 Orders**: Five compact B-tree indexes over `100,000` small order documents typically consume roughly **10–25 MB** in RAM (with prefix compression in WiredTiger), which fits trivially inside a standard MongoDB cache.
- **Write Overhead Trade-off**: Each insert updates 4–5 index entries (`awb` is skipped for `packed` orders until shipped). For a D2C coffee brand doing hundreds to low thousands of orders per day, this write overhead is negligible compared to the massive read speedup for support staff.

---

## 4. Pagination Strategy

- **Current Implementation (`GET /api/orders` & `GET /api/tickets`)**: Uses bounded `page` + `limit` (capped at `max 100` rows per request) so Express never serializes all 100,000 documents over the wire.
- **Scaling Note for Deep Pages at 100,000+ Orders**: Offset pagination (`skip((page - 1) * limit)`) is fast on early pages (`page 1–20`), where support agents work 99% of the time, but `skip(50000)` still walks 50,000 index keys. For deep browsing at 1 lakh+ rows, switch list endpoints to **keyset (cursor) pagination** using `{ createdAt: { $lt: lastSeenCreatedAt } }` (with `_id` tie-breaker), keeping every page fetch $O(\log N + \text{limit})$.

---

## 5. Additional Optimizations for Future Growth (Beyond 1 Lakh Orders)

1. **Index-Only Covered Queries for Counts & Existence Checks**: Queries like checking `openTicketCount` (`SupportTicket.countDocuments({ customerPhone, status: "open" })`) or resolving `orderId → customerPhone` can be served entirely from RAM (`IXSCAN` + `PROJECTION_COVERED`, `totalDocsExamined: 0`) by adding a covering compound index such as `{ orderId: 1, customerPhone: 1 }` if read QPS grows dramatically.
2. **Compound Index for Paginated Global Order List**: Adding `{ createdAt: -1 }` on `orders` ensures `GET /api/orders` (unfiltered newest-first browsing) also avoids a blocking sort across 100,000 rows.
3. **Partial Index for Delayed Shipments**: Converting `{ status: 1, createdAt: 1 }` to a **partial index** with `partialFilterExpression: { status: "shipped" }` shrinks the index to only active in-transit shipments (typically <5% of historical orders) rather than indexing 95,000 already-delivered orders.
4. **Ticket Queue Optimization**: Currently `listEnrichedTickets` aggregates open ticket counts across all `status: "open"` tickets and joins customers/latest orders in batched `$in` queries (avoiding N+1 queries). If open tickets grow into the tens of thousands, apply `$match` + `skip/limit` on tickets *before* looking up customers/latest orders for only the current page's 25 phone numbers, or maintain an atomic `openTicketCount` counter on `Customer`.
5. **Prefix / Fuzzy Customer Name Search**: If support later needs partial substring search on `customerName` or `items`, add a MongoDB Atlas Search (Lucene) index rather than unindexed regex `/.*foo.*/i` scans.
6. **Cold Archival / Read Replicas**: At multi-million order scale, archive delivered orders older than 18–24 months to cold storage / Online Archive and route heavy analytics/reporting queries to a secondary replica node.
