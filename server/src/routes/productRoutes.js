import { Router } from "express";
import { z } from "zod";
import { validateRequest } from "../middlewares/validateRequest.js";
import { getAllProducts, getProductBySlug } from "../services/productService.js";

const router = Router();

const listProductsQuerySchema = z.object({
  category: z.string().trim().optional(),
  featured: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => (v === "true" ? true : v === "false" ? false : undefined)),
});

const slugParamsSchema = z.object({
  slug: z.string().trim().min(1),
});

router.get(
  "/products",
  validateRequest({ query: listProductsQuerySchema }),
  async (req, res, next) => {
    try {
      const products = await getAllProducts(req.query);
      res.status(200).json({
        success: true,
        data: products,
        meta: { total: products.length },
      });
    } catch (err) {
      next(err);
    }
  }
);

router.get(
  "/products/:slug",
  validateRequest({ params: slugParamsSchema }),
  async (req, res, next) => {
    try {
      const product = await getProductBySlug(req.params.slug);
      if (!product) {
        return res.status(404).json({
          success: false,
          error: {
            code: "PRODUCT_NOT_FOUND",
            message: `No product found with slug "${req.params.slug}".`,
          },
        });
      }

      return res.status(200).json({
        success: true,
        data: product,
      });
    } catch (err) {
      return next(err);
    }
  }
);

export default router;
