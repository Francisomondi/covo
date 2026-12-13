import express from "express";
import mongoose from "mongoose";

const router = express.Router();

router.get("/", (req, res) => {
  const databaseConnected =
    mongoose.connection.readyState === 1;

  return res.status(databaseConnected ? 200 : 503).json({
    success: databaseConnected,
    message: databaseConnected
      ? "Nightclub Menu API is running."
      : "Database connection unavailable.",
    database: databaseConnected ? "connected" : "disconnected",
  });
});

export default router;