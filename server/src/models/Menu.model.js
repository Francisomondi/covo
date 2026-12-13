
import mongoose from "mongoose";

export const MENU_STATUSES = {
  ACTIVE: "ACTIVE",
  INACTIVE: "INACTIVE",
};

export const MENU_CATEGORIES = {
  FOOD: "FOOD",
  DRINKS: "DRINKS",
  COCKTAIL: "COCKTAIL",
  WINES: "WINES",
  SHISHA: "SHISHA",

  // Retained temporarily for existing database records.
  OTHER: "OTHER",
};

const menuSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    category: {
      type: String,
      required: true,
      enum: Object.values(MENU_CATEGORIES),
    },

    description: {
      type: String,
      default: "",
      maxlength: 500,
    },

    status: {
      type: String,
      enum: Object.values(MENU_STATUSES),
      default: MENU_STATUSES.INACTIVE,
    },

    fileUrl: {
      type: String,
      default: null,
    },

    storageKey: {
      type: String,
      default: null,
      select: false,
    },

    fileSize: {
      type: Number,
      default: null,
    },

    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

menuSchema.index({ category: 1, status: 1 });

const Menu = mongoose.model("Menu", menuSchema);

export default Menu;
