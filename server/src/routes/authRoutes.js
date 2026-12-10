import { Router } from "express";
import { z } from "zod";
import { validateRequest } from "../middlewares/validateRequest.js";
import { requireAuth } from "../middlewares/authMiddleware.js";
import {
  getOrdersForCustomerUser,
  getUserProfile,
  loginUser,
  registerCustomer,
} from "../services/authService.js";

const router = Router();

const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(120),
  email: z.string().trim().email("Enter a valid email address."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128),
  phone: z
    .string()
    .trim()
    .max(20)
    .optional()
    .default("")
    .refine((v) => !v || v.replace(/\D/g, "").length >= 10, {
      message: "Phone number must contain at least 10 digits if provided.",
    }),
});

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Password is required.").max(128),
  expectedRole: z.enum(["customer", "admin"]).optional(),
});

router.post(
  "/auth/register",
  validateRequest({ body: registerSchema }),
  async (req, res, next) => {
    try {
      const result = await registerCustomer(req.body);
      return res.status(201).json({
        success: true,
        data: result,
      });
    } catch (err) {
      return next(err);
    }
  }
);

router.post(
  "/auth/login",
  validateRequest({ body: loginSchema }),
  async (req, res, next) => {
    try {
      const result = await loginUser(req.body);
      return res.status(200).json({
        success: true,
        data: result,
      });
    } catch (err) {
      return next(err);
    }
  }
);

router.get("/auth/me", requireAuth, async (req, res, next) => {
  try {
    const user = await getUserProfile(req.user.id);
    return res.status(200).json({
      success: true,
      data: { user },
    });
  } catch (err) {
    return next(err);
  }
});

router.get("/auth/my-orders", requireAuth, async (req, res, next) => {
  try {
    const data = await getOrdersForCustomerUser(req.user);
    return res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
