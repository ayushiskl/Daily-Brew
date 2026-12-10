import mongoose from "mongoose";

const offerSchema = new mongoose.Schema(
  {
    offerId: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    promoCode: { type: String, required: true, trim: true, uppercase: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    isActive: { type: Boolean, default: true },
    priority: { type: Number, default: 0 },
  },
  { timestamps: true }
);

offerSchema.index({ offerId: 1 }, { unique: true });
offerSchema.index({ promoCode: 1 }, { unique: true });
offerSchema.index({ isActive: 1, startDate: 1, endDate: 1, priority: -1 });

export const Offer =
  mongoose.models.Offer || mongoose.model("Offer", offerSchema);
