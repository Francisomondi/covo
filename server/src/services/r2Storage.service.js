import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
} from "@aws-sdk/client-s3";

import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

import { env } from "../config/env.js";

const r2Client = new S3Client({
  region: "auto",

  endpoint: `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,

  forcePathStyle: true,

  credentials: {
    accessKeyId: env.R2_ACCESS_KEY_ID,
    secretAccessKey: env.R2_SECRET_ACCESS_KEY,
  },
});

export const uploadPdf = async ({ key, buffer }) => {
  const startedAt = Date.now();

  console.log("[R2] Upload started:", {
    key,
    sizeMB: (buffer.length / (1024 * 1024)).toFixed(2),
  });

  try {
    await r2Client.send(
      new PutObjectCommand({
        Bucket: env.R2_BUCKET_NAME,
        Key: key,
        Body: buffer,
        ContentType: "application/pdf",
        ContentLength: buffer.length,
        CacheControl: "private, no-store",
      })
    );

    console.log("[R2] Upload completed:", {
      durationMs: Date.now() - startedAt,
    });

    return key;
  } catch (error) {
    console.error("[R2] Upload failed:", {
      message: error.message,
      name: error.name,
      durationMs: Date.now() - startedAt,
    });

    throw error;
  }
};

export const deletePdf = async (key) => {
  if (!key) return;

  await r2Client.send(
    new DeleteObjectCommand({
      Bucket: env.R2_BUCKET_NAME,
      Key: key,
    })
  );
};

export const getPdfPreviewUrl = async (key) => {
  const command = new GetObjectCommand({
    Bucket: env.R2_BUCKET_NAME,
    Key: key,
    ResponseContentType: "application/pdf",
    ResponseContentDisposition: "inline",
    ResponseCacheControl: "private, no-store",
  });

  return getSignedUrl(r2Client, command, {
    expiresIn: 300,
  });
};