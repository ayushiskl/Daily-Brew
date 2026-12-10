import { Router } from "express";
import { getDbStatus } from "../config/db.js";
import { env } from "../config/env.js";

const router = Router();

router.get("/health", (_req, res) => {
  res.status(200).json({
    success: true,
    data: {
      service: "daily-brew-server",
      status: "ok",
      environment: env.NODE_ENV,
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
      database: getDbStatus(),
      aiServiceUrl: env.AI_SERVICE_URL,
    },
  });
});

export default router;
