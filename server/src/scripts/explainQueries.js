import { connectDatabase, disconnectDatabase } from "../config/db.js";
import { Order } from "../models/Order.js";
import { SupportTicket } from "../models/SupportTicket.js";

function collectStages(node, list = []) {
  if (!node) return list;
  list.push(node.stage + (node.indexName ? `(${node.indexName})` : ""));
  if (node.inputStage) collectStages(node.inputStage, list);
  if (Array.isArray(node.inputStages)) {
    for (const child of node.inputStages) collectStages(child, list);
  }
  return list;
}

function summarize(name, explainOutput) {
  const stats = explainOutput.executionStats;
  const stages = collectStages(explainOutput.queryPlanner.winningPlan);
  return {
    query: name,
    stages,
    hasBlockingSort: stages.includes("SORT"),
    nReturned: stats.nReturned,
    totalKeysExamined: stats.totalKeysExamined,
    totalDocsExamined: stats.totalDocsExamined,
    executionTimeMillis: stats.executionTimeMillis,
  };
}

async function run() {
  const connected = await connectDatabase();
  if (!connected) {
    console.error("MongoDB not reachable.");
    process.exit(1);
  }

  try {
    const cutoff = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const reports = [
      summarize(
        "Order lookup by orderId (DB10231)",
        await Order.find({ orderId: "DB10231" }).explain("executionStats")
      ),
      summarize(
        "Order lookup by AWB (DL883201)",
        await Order.find({ awb: "DL883201" }).explain("executionStats")
      ),
      summarize(
        "All customer orders sorted newest-first (9876500011)",
        await Order.find({ customerPhone: "9876500011" })
          .sort({ createdAt: -1 })
          .explain("executionStats")
      ),
      summarize(
        "Delayed shipments (status=shipped & createdAt < now-7d)",
        await Order.find({ status: "shipped", createdAt: { $lt: cutoff } }).explain(
          "executionStats"
        )
      ),
      summarize(
        "Open tickets by customerPhone (9876500011)",
        await SupportTicket.find({
          customerPhone: "9876500011",
          status: "open",
        }).explain("executionStats")
      ),
    ];

    console.log(JSON.stringify(reports, null, 2));
  } finally {
    await disconnectDatabase();
  }
}

run();
