
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { uploadPdf, deletePdf } from "../services/r2Storage.service.js";
import "../config/env.js";

const pdfPath = path.resolve(
  process.env.USERPROFILE,
  "Downloads",
  "COVO Hurlingham Food Menu V05.pdf"
);

const key = `diagnostics/${randomUUID()}.pdf`;

try {
  if (!fs.existsSync(pdfPath)) {
    throw new Error(`PDF not found: ${pdfPath}`);
  }

  const buffer = fs.readFileSync(pdfPath);

  console.log("Testing large PDF upload:", {
    filename: path.basename(pdfPath),
    sizeMB: (buffer.length / (1024 * 1024)).toFixed(2),
  });

  await uploadPdf({ key, buffer });

  console.log("SUCCESS: Large PDF uploaded.");

  await deletePdf(key);

  console.log("SUCCESS: Large PDF deleted.");
} catch (error) {
  console.error("LARGE PDF TEST FAILED:", {
    message: error.message,
    name: error.name,
    code: error.code,
    statusCode: error.$metadata?.httpStatusCode,
  });

  process.exitCode = 1;
}
