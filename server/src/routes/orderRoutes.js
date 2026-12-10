import { Router } from "express";
import { z } from "zod";
import { validateRequest } from "../middlewares/validateRequest.js";
import { requireAuth, requireRole } from "../middlewares/authMiddleware.js";
import { ORDER_STATUSES } from "../models/Order.js";
import {
  listDelayedOrdersController,
  listOrdersController,
  searchOrdersController,
} from "../controllers/orderController.js";

const router = Router();
router.use("/orders", requireAuth, requireRole("admin"));

const asOfSchema = z
  .string()
  .optional()
  .refine((val) => !val || !Number.isNaN(Date.parse(val)), {
    message: "asOf must be a valid ISO-8601 date string.",
  });

const searchQuerySchema = z
  .object({
    q: z.string().trim().min(2).max(60).optional(),
    phone: z
      .string()
      .trim()
      .min(7, "Enter at least 7 digits for phone search.")
      .max(20)
      .refine((v) => v.replace(/\D/g, "").length >= 10, {
        message: "Phone number must contain at least 10 digits.",
      })
      .optional(),
    orderId: z.string().trim().min(2).max(40).optional(),
    awb: z.string().trim().min(3).max(40).optional(),
    asOf: asOfSchema,
  })
  .refine((data) => Boolean(data.q || data.phone || data.orderId || data.awb), {
    message: "Provide at least one search parameter: q, phone, orderId, or awb.",
  });

const listOrdersQuerySchema = z.object({
  status: z.enum(["all", ...ORDER_STATUSES]).optional().default("all"),
  delayedOnly: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => v === "true"),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(25),
  asOf: asOfSchema,
});

const delayedQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(50),
  asOf: asOfSchema,
});

router.get(
  "/orders/search",
  validateRequest({ query: searchQuerySchema }),
  searchOrdersController
);

router.get(
  "/orders/flagged/delayed",
  validateRequest({ query: delayedQuerySchema }),
  listDelayedOrdersController
);

router.get(
  "/orders",
  validateRequest({ query: listOrdersQuerySchema }),
  listOrdersController
);

export default router;
