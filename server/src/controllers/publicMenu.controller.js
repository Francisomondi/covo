
import mongoose from "mongoose";

import Menu from "../models/Menu.model.js";
import { getPdfPreviewUrl } from "../services/r2Storage.service.js";

const CATEGORY_ORDER = [
  "FOOD",
  "DRINKS",
  "COCKTAIL",
  "WINES",
  "SHISHA",
];

export const getPublicMenus = async (req, res) => {
  try {
    const menus = await Menu.find({
      status: "ACTIVE",
      category: { $in: CATEGORY_ORDER },
    })
      .select("title category description fileSize updatedAt")
      .lean();

    menus.sort(
      (a, b) =>
        CATEGORY_ORDER.indexOf(a.category) -
        CATEGORY_ORDER.indexOf(b.category)
    );

    return res.status(200).json({
      success: true,
      menus: menus.map((menu) => ({
        id: menu._id.toString(),
        title: menu.title,
        category: menu.category,
        description: menu.description,
        fileSize: menu.fileSize,
        updatedAt: menu.updatedAt,
      })),
    });
  } catch (error) {
    console.error("Public menu retrieval error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve menus.",
    });
  }
};

export const getPublicMenuPreview = async (req, res) => {
  try {
    const { menuId } = req.params;

    if (!mongoose.isValidObjectId(menuId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid menu ID.",
      });
    }

    const menu = await Menu.findOne({
      _id: menuId,
      status: "ACTIVE",
      category: { $in: CATEGORY_ORDER },
    }).select("+storageKey");

    if (!menu || !menu.storageKey) {
      return res.status(404).json({
        success: false,
        message: "This menu is unavailable.",
      });
    }

    const previewUrl = await getPdfPreviewUrl(menu.storageKey);

    return res.status(200).json({
      success: true,
      previewUrl,
      expiresIn: 300,
    });
  } catch (error) {
    console.error("Public menu preview error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to open this menu. Please try again.",
    });
  }
};
