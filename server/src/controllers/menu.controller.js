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
    const validation = uploadSchema.safeParse({
      title: req.body.title,
      category: req.body.category,
      description: req.body.description || "",
    });

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid menu information.",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const { title, category, description } = validation.data;

    // Find the existing category menu.
    const existingMenu = await Menu.findOne({ category })
      .select("+storageKey");

    // Create a unique R2 key for every upload.
    newStorageKey =
      `menus/${category.toLowerCase()}/${randomUUID()}.pdf`;

    await uploadPdf({
      key: newStorageKey,
      buffer: req.file.buffer,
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

      // A replaced menu requires explicit reactivation.
      existingMenu.status = MENU_STATUSES.INACTIVE;

      menu = await existingMenu.save();

      // Delete the old file only after the new record is saved.
      if (oldStorageKey) {
        try {
          await deletePdf(oldStorageKey);
        } catch (cleanupError) {
          console.error(
            "Old PDF cleanup failed:",
            cleanupError.message
          );
        }
      }
    } else {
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
    }

    return res.status(201).json({
      success: true,
      message: existingMenu
        ? "Menu replaced successfully. Activate it when ready."
        : "Menu uploaded successfully. Activate it when ready.",
      menu: serializeMenu(menu),
    });
  } catch (error) {
    // Remove newly uploaded file if the database operation fails.
    if (newStorageKey) {
      try {
        await deletePdf(newStorageKey);
      } catch (cleanupError) {
        console.error(
          "Failed to clean up new PDF:",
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

    const previewUrl = await getPdfPreviewUrl(
      menu.storageKey
    );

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

    // Remove the database record first.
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