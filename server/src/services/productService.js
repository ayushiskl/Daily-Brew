import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import { z } from "zod";
import { Product } from "../models/Product.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_PRODUCTS_DIR = path.resolve(__dirname, "../../../data/products");

const productJsonSchema = z.object({
  productId: z.string().min(1),
  name: z.string().min(1),
  packSize: z.string().min(1),
  slug: z.string().min(1),
  category: z.string().min(1),
  categorySlug: z.string().min(1),
  featured: z.boolean().optional().default(false),
  badge: z.string().optional().default(""),
  tastingNotes: z.string().optional().default(""),
  description: z.string().min(1),
  images: z
    .array(
      z.object({
        imageKey: z.string().min(1),
        alt: z.string().min(1),
        caption: z.string().optional().default(""),
      })
    )
    .min(1),
  price: z.number().nonnegative(),
  mrp: z.number().nonnegative(),
  discount: z.number().min(0).max(100).optional(),
  benefits: z
    .array(
      z.object({
        title: z.string().min(1),
        description: z.string().min(1),
        icon: z.string().optional().default("sparkles"),
      })
    )
    .min(1),
  ingredients: z.object({
    summary: z.string().min(1),
    items: z.array(z.string()).default([]),
    dietaryTags: z.array(z.string()).default([]),
    nutrition: z
      .object({
        servingSize: z.string().default(""),
        caffeineMg: z.number().default(0),
        caloriesKcal: z.number().default(0),
        addedSugarGrams: z.number().default(0),
      })
      .optional(),
  }),
  howToServe: z
    .array(
      z.object({
        step: z.string().min(1),
        title: z.string().min(1),
        instruction: z.string().min(1),
      })
    )
    .min(1),
  faqs: z
    .array(
      z.object({
        question: z.string().min(1),
        answer: z.string().min(1),
      })
    )
    .min(1),
  rating: z.object({
    average: z.number().min(0).max(5),
    count: z.number().int().nonnegative(),
  }),
  reviews: z.array(
    z.object({
      id: z.string().min(1),
      author: z.string().min(1),
      city: z.string().optional().default(""),
      rating: z.number().min(1).max(5),
      date: z.string().optional().default(""),
      verified: z.boolean().optional().default(true),
      title: z.string().optional().default(""),
      comment: z.string().min(1),
    })
  ),
});

function normalizeProduct(raw) {
  const parsed = productJsonSchema.parse(raw);
  const computedDiscount =
    parsed.mrp > parsed.price
      ? Math.round(((parsed.mrp - parsed.price) / parsed.mrp) * 100)
      : 0;
  return {
    ...parsed,
    discount:
      typeof parsed.discount === "number" ? parsed.discount : computedDiscount,
  };
}

/**
 * Reads all JSON product fixtures directly from data/products/ so editing
 * any product JSON file immediately updates rendered API content.
 */
export async function loadProductsFromJson(productsDir = DEFAULT_PRODUCTS_DIR) {
  const entries = await fs.readdir(productsDir, { withFileTypes: true });
  const jsonFiles = entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
    .map((entry) => entry.name)
    .sort();

  const products = [];
  for (const filename of jsonFiles) {
    const filePath = path.join(productsDir, filename);
    const rawText = await fs.readFile(filePath, "utf-8");
    const parsed = normalizeProduct(JSON.parse(rawText));
    products.push(parsed);
  }

  // Keep classic-cold-brew and hazelnut-cold-brew first for consistent presentation
  const priorityOrder = [
    "classic-cold-brew",
    "hazelnut-cold-brew",
    "chikmagalur-arabica-beans",
    "artisanal-instant-coffee",
  ];
  products.sort((a, b) => {
    const ai = priorityOrder.indexOf(a.slug);
    const bi = priorityOrder.indexOf(b.slug);
    const aRank = ai === -1 ? 999 : ai;
    const bRank = bi === -1 ? 999 : bi;
    return aRank - bRank || a.name.localeCompare(b.name);
  });

  return products;
}

export async function syncProductsToDatabase(products) {
  if (mongoose.connection.readyState !== 1 || !products.length) {
    return;
  }
  const ops = products.map((product) => ({
    updateOne: {
      filter: { slug: product.slug },
      update: { $set: product },
      upsert: true,
    },
  }));
  await Product.bulkWrite(ops, { ordered: false });
}

export async function getAllProducts(
  { category, featured } = {},
  productsDir = DEFAULT_PRODUCTS_DIR
) {
  const products = await loadProductsFromJson(productsDir);
  syncProductsToDatabase(products).catch(() => {});

  return products.filter((product) => {
    if (
      category &&
      category !== "all" &&
      product.categorySlug !== category.toLowerCase() &&
      product.category.toLowerCase() !== category.toLowerCase()
    ) {
      return false;
    }
    if (featured === true && !product.featured) {
      return false;
    }
    return true;
  });
}

export async function getProductBySlug(slug, productsDir = DEFAULT_PRODUCTS_DIR) {
  const normalizedSlug = String(slug || "").trim().toLowerCase();
  const products = await loadProductsFromJson(productsDir);
  syncProductsToDatabase(products).catch(() => {});

  return products.find((p) => p.slug.toLowerCase() === normalizedSlug) || null;
}
