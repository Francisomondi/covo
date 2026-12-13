import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import { env } from "../config/env.js";
import Admin from "../models/Admin.model.js";

const createAdmin = async () => {
  try {
    await mongoose.connect(env.MONGODB_URI);

    const email = env.ADMIN_EMAIL.toLowerCase().trim();

    const existingAdmin = await Admin.findOne({ email });

    if (existingAdmin) {
      console.log("Administrator account already exists.");
      return;
    }

    const hashedPassword = await bcrypt.hash(
      env.ADMIN_PASSWORD,
      12
    );

    await Admin.create({
      name: env.ADMIN_NAME,
      email,
      password: hashedPassword,
      role: "ADMIN",
    });

    console.log("Administrator account created successfully.");
  } catch (error) {
    console.error("Admin creation failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

createAdmin();