import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import Admin from "../models/Admin.model.js";

export const requireAdmin = async (req, res, next) => {
  try {
    const token = req.cookies?.admin_token;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const decoded = jwt.verify(
      token,
      env.JWT_ACCESS_SECRET,
      {
        algorithms: ["HS256"],
      }
    );

    if (decoded.role !== "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Access denied.",
      });
    }

    const admin = await Admin.findById(decoded.id)
      .select("_id name email role isActive");

    if (!admin || !admin.isActive) {
      return res.status(401).json({
        success: false,
        message: "Administrator account unavailable.",
      });
    }

    req.admin = admin;

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired session.",
    });
  }
};