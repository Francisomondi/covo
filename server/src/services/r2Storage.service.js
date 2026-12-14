
import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
} from "@aws-sdk/client-s3";

import { Upload } from "@aws-sdk/lib-storage";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { NodeHttpHandler } from "@smithy/node-http-handler";

import { env } from "../config/env.js";

const r2Client = new S3Client({
  region: "auto",

  endpoint: `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,

  forcePathStyle: true,

  credentials: {
    accessKeyId: env.R2_ACCESS_KEY_ID,
    secretAccessKey: env.R2_SECRET_ACCESS_KEY,
  },

  requestChecksumCalculation: "WHEN_REQUIRED",
  responseChecksumValidation: "WHEN_REQUIRED",

  maxAttempts: 3,

  requestHandler: new NodeHttpHandler({
    connectionTimeout: 10000,
    requestTimeout: 150000,
    socketTimeout: 150000,
  }),
});

export const uploadPdf = async ({ key, buffer }) => {
  const startedAt = Date.now();

  console.log("[R2] Multipart upload started:", {
    key,
    sizeMB: (buffer.length / (1024 * 1024)).toFixed(2),
  });

  const upload = new Upload({
    client: r2Client,

    params: {
      Bucket: env.R2_BUCKET_NAME,
      Key: key,
      Body: buffer,
      ContentType: "application/pdf",
      CacheControl: "private, no-store",
    },

    // Split larger PDFs into 5 MB parts.
    partSize: 5 * 1024 * 1024,

    // Upload two parts concurrently.
    queueSize: 2,

    // Clean up incomplete multipart uploads after errors.
    leavePartsOnError: false,
  });

  upload.on("httpUploadProgress", (progress) => {
    console.log("[R2] Upload progress:", {
      loadedMB: progress.loaded
        ? (progress.loaded / (1024 * 1024)).toFixed(2)
        : undefined,
      totalMB: progress.total
        ? (progress.total / (1024 * 1024)).toFixed(2)
        : undefined,
      part: progress.part,
    });
  });

  try {
    await upload.done();

    console.log("[R2] Multipart upload completed:", {
      key,
      durationMs: Date.now() - startedAt,
    });

    return key;
  } catch (error) {
    console.error("[R2] Multipart upload failed:", {
      message: error.message,
      name: error.name,
      code: error.code,
      httpStatusCode: error.$metadata?.httpStatusCode,
      requestId: error.$metadata?.requestId,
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
