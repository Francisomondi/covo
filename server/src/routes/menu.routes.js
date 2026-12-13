import express from "express";

import {
  getAdminMenus,
  uploadMenu,
  previewMenu,
  updateMenuStatus,
  deleteMenu,
} from "../controllers/menu.controller.js";

import { requireAdmin } from "../middleware/auth.middleware.js";
import { requireTrustedOrigin } from "../middleware/trustedOrigin.middleware.js";
import { uploadMenuPdf } from "../middleware/upload.middleware.js";

const router = express.Router();

// All menu management endpoints require administrator authentication.
router.use(requireAdmin);

router.get("/", getAdminMenus);

router.post(
  "/",
  requireTrustedOrigin,
  uploadMenuPdf,
  uploadMenu
);

router.get("/:menuId/preview", previewMenu);

router.patch(
  "/:menuId/status",
  requireTrustedOrigin,
  updateMenuStatus
);

router.delete(
  "/:menuId",
  requireTrustedOrigin,
  deleteMenu
);

export default router;