import { connectDatabase, disconnectDatabase } from "../config/db.js";
import { Product } from "../models/Product.js";
import { Offer } from "../models/Offer.js";
import {
  loadProductsFromJson,
  syncProductsToDatabase,
} from "../services/productService.js";
import {
  loadOffersFromJson,
  syncOffersToDatabase,
} from "../services/offerService.js";

async function seedPartA() {
  const connected = await connectDatabase();
  if (!connected) {
    console.error("[seed] MongoDB is not reachable. Start MongoDB and retry.");
    process.exit(1);
  }

  try {
    await Product.syncIndexes();
    await Offer.syncIndexes();

    const products = await loadProductsFromJson();
    await syncProductsToDatabase(products);

    const offers = await loadOffersFromJson();
    await syncOffersToDatabase(offers);

    console.log(
      `[seed] Seeded ${products.length} products and ${offers.length} offers with synced indexes.`
    );
  } finally {
    await disconnectDatabase();
  }
}

seedPartA().catch((err) => {
  console.error("[seed] Failed:", err);
  process.exit(1);
});
