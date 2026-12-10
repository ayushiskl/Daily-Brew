import mongoose from "mongoose";

export const TICKET_CHANNELS = ["whatsapp", "email", "chat", "phone"];
export const TICKET_STATUSES = ["open", "resolved"];

const replySchema = new mongoose.Schema(
  {
    body: { type: String, required: true, trim: true },
    sentBy: { type: String, default: "Support Agent", trim: true },
    sentAt: { type: Date, default: () => new Date() },
    orderStatusAtReply: { type: String, default: null },
  },
  { _id: false }
);

const supportTicketSchema = new mongoose.Schema(
  {
    ticketId: {
      type: String,
      required: true,
      trim: true,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      default: null,
    },
    customerPhone: {
      type: String,
      required: true,
      trim: true,
    },
    createdAt: {
      type: Date,
      required: true,
    },
    channel: {
      type: String,
      enum: TICKET_CHANNELS,
      required: true,
      lowercase: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: TICKET_STATUSES,
      default: "open",
      lowercase: true,
    },
    replies: {
      type: [replySchema],
      default: [],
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

supportTicketSchema.index({ ticketId: 1 }, { unique: true });
supportTicketSchema.index({ status: 1, createdAt: -1 });
supportTicketSchema.index({ customerPhone: 1, status: 1 });
supportTicketSchema.index({ customer: 1, status: 1 });

export const SupportTicket =
  mongoose.models.SupportTicket ||
  mongoose.model("SupportTicket", supportTicketSchema);
