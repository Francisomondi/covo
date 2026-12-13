
import express from "express";

import {
  getPublicMenus,
  getPublicMenuPreview,
} from "../controllers/publicMenu.controller.js";

const router = express.Router();

// No admin authentication required.
router.get("/", getPublicMenus);

router.get("/:menuId/preview", getPublicMenuPreview);

export default router;
