import express from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";

import {
  loginAdmin,
  getCurrentAdmin,
  logoutAdmin,
} from "../controllers/auth.controller.js";

import { requireAdmin } from "../middleware/auth.middleware.js";
import { requireTrustedOrigin } from "../middleware/trustedOrigin.middleware.js";

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login attempts. Please try again later.",
  },
});

const loginSchema = z.object({
  email: z.string().email().max(254),
  password: z.string().min(1).max(128),
});

router.post(
  "/login",
  loginLimiter,
  requireTrustedOrigin,
  (req, res, next) => {
    const result = loginSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email and password.",
      });
    }

    req.body = result.data;

    next();
  },
  loginAdmin
);

router.get("/me", requireAdmin, getCurrentAdmin);

router.post(
  "/logout",
  requireTrustedOrigin,
  requireAdmin,
  logoutAdmin
);

export default router;