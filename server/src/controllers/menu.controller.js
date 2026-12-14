
import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import { z } from "zod";

import Menu, {
  MENU_CATEGORIES,
  MENU_STATUSES,
} from "../models/Menu.model.js";

import {
  uploadPdf,
  deletePdf,
  getPdfPreviewUrl,
} from "../services/r2Storage.service.js";

const uploadSchema = z.object({
  title: z.string().trim().min(2).max(100),
  category: z.enum(Object.values(MENU_CATEGORIES)),
  description: z.string().trim().max(500).default(""),
});

const statusSchema = z.object({
  status: z.enum(Object.values(MENU_STATUSES)),
});

const serializeMenu = (menu) => ({
  id: menu._id,
  title: menu.title,
  category: menu.category,
  description: menu.description,
  status: menu.status,
  fileSize: menu.fileSize,
  uploadedBy: menu.uploadedBy,
  createdAt: menu.createdAt,
  updatedAt: menu.updatedAt,
});

export const getAdminMenus = async (req, res, next) => {
  try {
    const menus = await Menu.find()
      .sort({ category: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      menus: menus.map(serializeMenu),
    });
  } catch (error) {
    next(error);
  }
};

export const uploadMenu = async (req, res, next) => {
  let newStorageKey = null;

  try {
    console.log("[UPLOAD 4] Controller started");

    console.log("[UPLOAD INFO]", {
      title: req.body.title,
      category: req.body.category,
      filename: req.file?.originalname,
      size: req.file?.size,
      adminId: req.admin?._id,
    });

    const validation = uploadSchema.safeParse({
      title: req.body.title,
      category: req.body.category,
      description: req.body.description || "",
    });

    if (!validation.success) {
      console.error(
        "[UPLOAD VALIDATION FAILED]",
        validation.error.flatten().fieldErrors
      );

      return res.status(400).json({
        success: false,
        message: "Invalid menu information.",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const { title, category, description } = validation.data;

    console.log("[UPLOAD] Checking existing menu:", category);

    const existingMenu = await Menu.findOne({ category })
      .select("+storageKey");

    newStorageKey =
      `menus/${category.toLowerCase()}/${randomUUID()}.pdf`;

    console.log("[UPLOAD 5] Sending PDF to Cloudflare R2:", {
      key: newStorageKey,
      size: req.file.size,
    });

    const r2StartedAt = Date.now();

    await uploadPdf({
      key: newStorageKey,
      buffer: req.file.buffer,
    });

    console.log("[UPLOAD 6] Cloudflare R2 upload completed:", {
      durationMs: Date.now() - r2StartedAt,
    });

    let menu;

    if (existingMenu) {
      const oldStorageKey = existingMenu.storageKey;

      existingMenu.title = title;
      existingMenu.description = description;
      existingMenu.storageKey = newStorageKey;
      existingMenu.fileUrl = null;
      existingMenu.fileSize = req.file.size;
      existingMenu.uploadedBy = req.admin._id;
      existingMenu.status = MENU_STATUSES.INACTIVE;

      console.log("[UPLOAD 7] Saving replacement menu to MongoDB");

      menu = await existingMenu.save();

      console.log("[UPLOAD 8] MongoDB operation completed");

      if (oldStorageKey) {
        try {
          await deletePdf(oldStorageKey);

          console.log("[UPLOAD] Old PDF deleted successfully");
        } catch (cleanupError) {
          console.error(
            "[UPLOAD WARNING] Old PDF cleanup failed:",
            cleanupError.message
          );
        }
      }
    } else {
      console.log("[UPLOAD 7] Creating menu record in MongoDB");

      menu = await Menu.create({
        title,
        category,
        description,
        status: MENU_STATUSES.INACTIVE,
        fileUrl: null,
        storageKey: newStorageKey,
        fileSize: req.file.size,
        uploadedBy: req.admin._id,
      });

      console.log("[UPLOAD 8] MongoDB operation completed");
    }

    console.log("[UPLOAD SUCCESS]", {
      menuId: menu._id,
      category: menu.category,
    });

    return res.status(201).json({
      success: true,
      message: existingMenu
        ? "Menu replaced successfully. Activate it when ready."
        : "Menu uploaded successfully. Activate it when ready.",
      menu: serializeMenu(menu),
    });
  } catch (error) {
    console.error("[UPLOAD FAILED] Controller error:", {
      message: error.message,
      name: error.name,
      code: error.code,
      stack: error.stack,
    });

    if (newStorageKey) {
      try {
        console.log("[UPLOAD CLEANUP] Removing new PDF from R2");

        await deletePdf(newStorageKey);

        console.log("[UPLOAD CLEANUP] New PDF removed successfully");
      } catch (cleanupError) {
        console.error(
          "[UPLOAD CLEANUP FAILED]",
          cleanupError.message
        );
      }
    }

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A menu already exists for this category.",
      });
    }

    next(error);
  }
};

export const previewMenu = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.menuId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid menu ID.",
      });
    }

    const menu = await Menu.findById(req.params.menuId)
      .select("+storageKey");

    if (!menu || !menu.storageKey) {
      return res.status(404).json({
        success: false,
        message: "Menu PDF not found.",
      });
    }

    const previewUrl = await getPdfPreviewUrl(menu.storageKey);

    return res.status(200).json({
      success: true,
      previewUrl,
      expiresIn: 300,
    });
  } catch (error) {
    next(error);
  }
};

export const updateMenuStatus = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.menuId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid menu ID.",
      });
    }

    const validation = statusSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid menu status.",
      });
    }

    const menu = await Menu.findById(req.params.menuId)
      .select("+storageKey");

    if (!menu || !menu.storageKey) {
      return res.status(404).json({
        success: false,
        message: "Menu not found.",
      });
    }

    menu.status = validation.data.status;

    await menu.save();

    return res.status(200).json({
      success: true,
      message: "Menu status updated successfully.",
      menu: serializeMenu(menu),
    });
  } catch (error) {
    next(error);
  }
};

export const deleteMenu = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.menuId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid menu ID.",
      });
    }

    const menu = await Menu.findById(req.params.menuId)
      .select("+storageKey");

    if (!menu) {
      return res.status(404).json({
        success: false,
        message: "Menu not found.",
      });
    }

    const storageKey = menu.storageKey;

    await menu.deleteOne();

    let storageCleanupWarning = false;

    try {
      await deletePdf(storageKey);
    } catch (error) {
      storageCleanupWarning = true;

      console.error(
        "PDF storage cleanup failed:",
        error.message
      );
    }

    return res.status(200).json({
      success: true,
      message: storageCleanupWarning
        ? "Menu deleted, but its stored PDF requires cleanup."
        : "Menu deleted successfully.",
      storageCleanupWarning,
    });
  } catch (error) {
    next(error);
  }
};
