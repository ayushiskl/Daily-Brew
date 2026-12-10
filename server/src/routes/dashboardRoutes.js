import { Router } from "express";
import { requireAuth, requireRole } from "../middlewares/authMiddleware.js";
import { getAdminOverview } from "../services/dashboardService.js";

const router = Router();

router.get(
  "/dashboard/overview",
  requireAuth,
  requireRole("admin"),
  async (_req, res, next) => {
  try {
    const overview = await getAdminOverview(new Date());
    return res.status(200).json({
      success: true,
      data: overview,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
