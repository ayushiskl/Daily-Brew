import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import { z } from "zod";
import { Offer } from "../models/Offer.js";
import {
  getActiveOffer,
  getActiveOffers,
  getOfferLifecycleStatus,
} from "../utils/offerDateUtils.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_OFFERS_FILE = path.resolve(__dirname, "../../../data/offers.json");

const offerJsonSchema = z.object({
  offerId: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
  promoCode: z.string().min(1),
  startDate: z.string().refine((val) => !Number.isNaN(Date.parse(val)), {
    message: "Invalid startDate ISO string",
  }),
  endDate: z.string().refine((val) => !Number.isNaN(Date.parse(val)), {
    message: "Invalid endDate ISO string",
  }),
  isActive: z.boolean(),
  priority: z.number().optional().default(0),
});

export async function loadOffersFromJson(offersFile = DEFAULT_OFFERS_FILE) {
  const rawText = await fs.readFile(offersFile, "utf-8");
  const parsedList = z.array(offerJsonSchema).parse(JSON.parse(rawText));
  return parsedList;
}

export async function syncOffersToDatabase(offers) {
  if (mongoose.connection.readyState !== 1 || !offers.length) {
    return;
  }
  const ops = offers.map((offer) => ({
    updateOne: {
      filter: { offerId: offer.offerId },
      update: {
        $set: {
          ...offer,
          startDate: new Date(offer.startDate),
          endDate: new Date(offer.endDate),
        },
      },
      upsert: true,
    },
  }));
  await Offer.bulkWrite(ops, { ordered: false });
}

export async function listAllOffers(now = new Date(), offersFile = DEFAULT_OFFERS_FILE) {
  const offers = await loadOffersFromJson(offersFile);
  syncOffersToDatabase(offers).catch(() => {});

  return offers.map((offer) => ({
    ...offer,
    runtimeStatus: getOfferLifecycleStatus(offer, now),
  }));
}

export async function fetchActiveOfferState(
  now = new Date(),
  offersFile = DEFAULT_OFFERS_FILE
) {
  const offers = await loadOffersFromJson(offersFile);
  syncOffersToDatabase(offers).catch(() => {});

  const activeOffers = getActiveOffers(offers, now);
  const activeOffer = getActiveOffer(offers, now);

  return {
    offer: activeOffer,
    activeOffers,
    evaluatedAt: (now instanceof Date ? now : new Date(now)).toISOString(),
  };
}
