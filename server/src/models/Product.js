import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    productId: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    packSize: { type: String, required: true, trim: true },
    slug: { type: String, required: true, trim: true, lowercase: true },
    category: { type: String, required: true, trim: true },
    categorySlug: { type: String, required: true, trim: true, lowercase: true },
    featured: { type: Boolean, default: false },
    badge: { type: String, default: "" },
    tastingNotes: { type: String, default: "" },
    description: { type: String, required: true },
    images: [
      {
        imageKey: { type: String, required: true },
        alt: { type: String, required: true },
        caption: { type: String, default: "" },
      },
    ],
    price: { type: Number, required: true, min: 0 },
    mrp: { type: Number, required: true, min: 0 },
    discount: { type: Number, required: true, min: 0, max: 100 },
    benefits: [
      {
        title: { type: String, required: true },
        description: { type: String, required: true },
        icon: { type: String, default: "sparkles" },
      },
    ],
    ingredients: {
      summary: { type: String, required: true },
      items: [{ type: String }],
      dietaryTags: [{ type: String }],
      nutrition: {
        servingSize: { type: String, default: "" },
        caffeineMg: { type: Number, default: 0 },
        caloriesKcal: { type: Number, default: 0 },
        addedSugarGrams: { type: Number, default: 0 },
      },
    },
    howToServe: [
      {
        step: { type: String, required: true },
        title: { type: String, required: true },
        instruction: { type: String, required: true },
      },
    ],
    faqs: [
      {
        question: { type: String, required: true },
        answer: { type: String, required: true },
      },
    ],
    rating: {
      average: { type: Number, default: 0, min: 0, max: 5 },
      count: { type: Number, default: 0, min: 0 },
    },
    reviews: [
      {
        id: { type: String, required: true },
        author: { type: String, required: true },
        city: { type: String, default: "" },
        rating: { type: Number, required: true, min: 1, max: 5 },
        date: { type: String, default: "" },
        verified: { type: Boolean, default: true },
        title: { type: String, default: "" },
        comment: { type: String, required: true },
      },
    ],
  },
  { timestamps: true }
);

productSchema.index({ slug: 1 }, { unique: true });
productSchema.index({ productId: 1 }, { unique: true });
productSchema.index({ categorySlug: 1, featured: -1 });

export const Product =
  mongoose.models.Product || mongoose.model("Product", productSchema);
