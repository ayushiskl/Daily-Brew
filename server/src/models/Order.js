import mongoose from "mongoose";

export const ORDER_STATUSES = ["packed", "shipped", "delivered", "returned"];

const orderSchema = new mongoose.Schema(
  {
    orderId: {
      type: String,
      required: true,
      trim: true,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
    },
    customerPhone: {
      type: String,
      required: true,
      trim: true,
    },
    customerName: {
      type: String,
      required: true,
      trim: true,
    },
    createdAt: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ORDER_STATUSES,
      required: true,
    },
    courier: {
      type: String,
      default: null,
      trim: true,
    },
    awb: {
      type: String,
      default: undefined,
      trim: true,
    },
    pincode: {
      type: String,
      default: "",
      trim: true,
    },
    items: {
      type: String,
      required: true,
      trim: true,
    },
    total: {
      type: Number,
      required: true,
      min: 0,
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
  {
    timestamps: { createdAt: false, updatedAt: true },
  }
);

// Mandatory indexes for Part C & 1-lakh (100,000) order scalability:
orderSchema.index({ orderId: 1 }, { unique: true });
orderSchema.index({ createdAt: -1 });
orderSchema.index({ customerPhone: 1, createdAt: -1 });
orderSchema.index({ customer: 1, createdAt: -1 });
orderSchema.index({ awb: 1 }, { sparse: true });
orderSchema.index({ status: 1, createdAt: 1 });

export const Order =
  mongoose.models.Order || mongoose.model("Order", orderSchema);
