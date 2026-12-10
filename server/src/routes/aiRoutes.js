import { Router } from "express";
import { z } from "zod";
import { validateRequest } from "../middlewares/validateRequest.js";
import { requireAuth, requireRole } from "../middlewares/authMiddleware.js";
import {
  getEvaluationReport,
  proxyChat,
  proxyKnowledgeBase,
  proxyMetrics,
  proxyRunEvaluation,
} from "../services/aiProxyService.js";

const router = Router();

const chatBodySchema = z.object({
  question: z.string().trim().min(1, "Question is required.").max(1000),
  mode: z.enum(["optimized", "baseline"]).optional().default("optimized"),
});

router.post(
  "/ai/chat",
  validateRequest({ body: chatBodySchema }),
  async (req, res, next) => {
    try {
      const result = await proxyChat(req.body);
      return res.status(200).json({
        success: true,
        data: result,
      });
    } catch (err) {
      return next(err);
    }
  }
);

router.get("/ai/knowledge-base", async (_req, res, next) => {
  try {
    const kb = await proxyKnowledgeBase();
    return res.status(200).json({
      success: true,
      data: kb,
    });
  } catch (err) {
    return next(err);
  }
});

router.get(
  "/ai/metrics",
  requireAuth,
  requireRole("admin"),
  async (_req, res, next) => {
  try {
    const metrics = await proxyMetrics();
    return res.status(200).json({
      success: true,
      data: metrics,
    });
  } catch (err) {
    return next(err);
  }
});

router.get(
  "/ai/evaluation",
  requireAuth,
  requireRole("admin"),
  async (_req, res, next) => {
  try {
    const report = await getEvaluationReport();
    return res.status(200).json({
      success: true,
      data: report,
    });
  } catch (err) {
    return next(err);
  }
});

router.post(
  "/ai/evaluate",
  requireAuth,
  requireRole("admin"),
  async (_req, res, next) => {
  try {
    await proxyRunEvaluation();
    const report = await getEvaluationReport();
    return res.status(200).json({
      success: true,
      data: report,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
