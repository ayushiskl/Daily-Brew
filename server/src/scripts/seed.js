import { connectDatabase, disconnectDatabase } from "../config/db.js";
import { Product } from "../models/Product.js";
import { Offer } from "../models/Offer.js";
import { Customer } from "../models/Customer.js";
import { Order } from "../models/Order.js";
import { SupportTicket } from "../models/SupportTicket.js";
import { User } from "../models/User.js";
import { seedDefaultUsers } from "../services/authService.js";
import {
  loadProductsFromJson,
  syncProductsToDatabase,
} from "../services/productService.js";
import {
  loadOffersFromJson,
  syncOffersToDatabase,
} from "../services/offerService.js";
import { importSupportCsvsToMongo } from "../services/csvImportService.js";

async function seedAll() {
  const connected = await connectDatabase();
  if (!connected) {
    console.error("[seed] MongoDB is not reachable. Start MongoDB and retry.");
    process.exit(1);
  }

  try {
    // Ensure all production indexes exist before/after seeding
    await Promise.all([
      Product.syncIndexes(),
      Offer.syncIndexes(),
      Customer.syncIndexes(),
      Order.syncIndexes(),
      SupportTicket.syncIndexes(),
      User.syncIndexes(),
    ]);

    const products = await loadProductsFromJson();
    await syncProductsToDatabase(products);

    const offers = await loadOffersFromJson();
    await syncOffersToDatabase(offers);

    const csvReport = await importSupportCsvsToMongo();
    const userSeed = await seedDefaultUsers();

    console.log(
      `[seed] Seeded ${products.length} products, ${offers.length} offers, ` +
        `${csvReport.customersImported} customers, ${csvReport.ordersImported} orders, ` +
        `${csvReport.ticketsImported} support tickets, and ${userSeed.totalSeedAccounts} demo auth accounts with synced indexes.`
    );
    if (csvReport.skippedOrders.length || csvReport.skippedTickets.length) {
      console.warn(
        `[seed] Skipped invalid CSV rows: orders=${csvReport.skippedOrders.length}, tickets=${csvReport.skippedTickets.length}`
      );
    }
  } finally {
    await disconnectDatabase();
  }
}

seedAll().catch((err) => {
  console.error("[seed] Failed:", err);
  process.exit(1);
});
