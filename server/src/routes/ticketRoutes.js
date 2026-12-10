import { Router } from "express";
import { z } from "zod";
import { validateRequest } from "../middlewares/validateRequest.js";
import { requireAuth, requireRole } from "../middlewares/authMiddleware.js";
import {
  getTicketByIdController,
  listTicketsController,
  replyToTicketController,
} from "../controllers/ticketController.js";

const router = Router();
router.use("/tickets", requireAuth, requireRole("admin"));

const asOfSchema = z
  .string()
  .optional()
  .refine((val) => !val || !Number.isNaN(Date.parse(val)), {
    message: "asOf must be a valid ISO-8601 date string.",
  });

const listTicketsQuerySchema = z.object({
  status: z.enum(["open", "resolved", "all"]).optional().default("open"),
  flaggedOnly: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => v === "true"),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(25),
  asOf: asOfSchema,
});

const ticketParamsSchema = z.object({
  ticketId: z.string().trim().min(2).max(40),
});

const replyBodySchema = z.object({
  replyText: z.string().trim().min(1, "Reply text cannot be empty.").max(4000),
  sentBy: z.string().trim().min(1).max(100).optional().default("Support Agent"),
  resolve: z.boolean().optional().default(false),
});

router.get(
  "/tickets",
  validateRequest({ query: listTicketsQuerySchema }),
  listTicketsController
);

router.get(
  "/tickets/:ticketId",
  validateRequest({
    params: ticketParamsSchema,
    query: z.object({ asOf: asOfSchema }),
  }),
  getTicketByIdController
);

router.post(
  "/tickets/:ticketId/reply",
  validateRequest({
    params: ticketParamsSchema,
    body: replyBodySchema,
  }),
  replyToTicketController
);

export default router;
