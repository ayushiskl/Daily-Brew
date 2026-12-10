import mongoose from "mongoose";

const customerSchema = new mongoose.Schema(
  {
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    defaultPincode: {
      type: String,
      default: null,
      trim: true,
    },
    isSynthetic: {
      type: Boolean,
      default: false,
    },
    dataSource: {
      type: String,
      enum: ["assignment_sample", "synthetic_generator", "live"],
      default: "live",
    },
  },
  { timestamps: true }
);

customerSchema.index({ phone: 1 }, { unique: true });
customerSchema.index({ name: 1 });

export const Customer =
  mongoose.models.Customer || mongoose.model("Customer", customerSchema);
