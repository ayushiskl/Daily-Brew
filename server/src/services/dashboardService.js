import { Customer } from "../models/Customer.js";
import { Order } from "../models/Order.js";
import { SupportTicket } from "../models/SupportTicket.js";
import { getAllProducts } from "./productService.js";
import { fetchActiveOfferState } from "./offerService.js";
import { listEnrichedTickets } from "./ticketService.js";
import { getEvaluationReport } from "./aiProxyService.js";
import { DELAYED_SHIPMENT_DAYS } from "../utils/supportRules.js";

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export async function getAdminOverview(now = new Date()) {
  const cutoffDate = new Date(
    now.getTime() - DELAYED_SHIPMENT_DAYS * MS_PER_DAY
  );

  const [
    totalOrders,
    totalCustomers,
    statusBreakdownAgg,
    delayedShipmentsCount,
    openTicketsCount,
    resolvedTicketsCount,
    repeatOpenCustomersAgg,
    products,
    activeOfferState,
    flaggedTicketsResult,
    evalReport,
  ] = await Promise.all([
    Order.countDocuments({}),
    Customer.countDocuments({}),
    Order.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Order.countDocuments({ status: "shipped", createdAt: { $lt: cutoffDate } }),
    SupportTicket.countDocuments({ status: "open" }),
    SupportTicket.countDocuments({ status: "resolved" }),
    SupportTicket.aggregate([
      { $match: { status: "open" } },
      { $group: { _id: "$customerPhone", openCount: { $sum: 1 } } },
      { $match: { openCount: { $gt: 1 } } },
      { $count: "total" },
    ]),
    getAllProducts(),
    fetchActiveOfferState(now),
    listEnrichedTickets({ status: "open", flaggedOnly: true, page: 1, limit: 6, now }),
    getEvaluationReport().catch(() => null),
  ]);

  const ordersByStatus = {
    packed: 0,
    shipped: 0,
    delivered: 0,
    returned: 0,
  };
  for (const row of statusBreakdownAgg) {
    if (row._id in ordersByStatus) {
      ordersByStatus[row._id] = row.count;
    }
  }

  return {
    evaluatedAt: now.toISOString(),
    kpis: {
      totalOrders,
      totalCustomers,
      openTicketsCount,
      resolvedTicketsCount,
      delayedShipmentsCount,
      repeatTicketCustomersCount: repeatOpenCustomersAgg[0]?.total || 0,
      totalProducts: products.length,
      activeOffersCount: activeOfferState.activeOffers.length,
    },
    ordersByStatus,
    recentFlaggedTickets: flaggedTicketsResult.items,
    aiBenchmarkSummary: evalReport?.comparison
      ? {
          executedAt: evalReport.comparison.executed_at,
          kbEntryCount: evalReport.comparison.kb_entry_count,
          measurementsComplete:
            evalReport.comparison.baseline?.measurements_complete &&
            evalReport.comparison.optimized?.measurements_complete,
          llmCallsAvoided: evalReport.comparison.deltas?.llm_calls_avoided ?? null,
          inputTokenReductionPct:
            evalReport.comparison.deltas?.input_token_reduction_pct ?? null,
          costReductionPct:
            evalReport.comparison.deltas?.cost_reduction_pct ?? null,
          baselineLlmCalls: evalReport.comparison.baseline?.llm_calls ?? null,
          optimizedLlmCalls: evalReport.comparison.optimized?.llm_calls ?? null,
        }
      : null,
    aiServiceReachable: Boolean(evalReport?.aiServiceReachable),
  };
}
