import { Router } from "express";
import { z } from "zod";
import { validateRequest } from "../middlewares/validateRequest.js";
import { fetchActiveOfferState, listAllOffers } from "../services/offerService.js";

const router = Router();

const offerQuerySchema = z.object({
  asOf: z
    .string()
    .optional()
    .refine((val) => !val || !Number.isNaN(Date.parse(val)), {
      message: "asOf must be a valid ISO-8601 date string.",
    }),
});

router.get(
  "/offers/active",
  validateRequest({ query: offerQuerySchema }),
  async (req, res, next) => {
    try {
      const evaluationNow = req.query.asOf ? new Date(req.query.asOf) : new Date();
      const state = await fetchActiveOfferState(evaluationNow);
      res.status(200).json({
        success: true,
        data: state,
      });
    } catch (err) {
      next(err);
    }
  }
);

router.get(
  "/offers",
  validateRequest({ query: offerQuerySchema }),
  async (req, res, next) => {
    try {
      const evaluationNow = req.query.asOf ? new Date(req.query.asOf) : new Date();
      const offers = await listAllOffers(evaluationNow);
      res.status(200).json({
        success: true,
        data: offers,
        meta: {
          total: offers.length,
          evaluatedAt: evaluationNow.toISOString(),
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
