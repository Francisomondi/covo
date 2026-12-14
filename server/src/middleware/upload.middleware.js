import multer from "multer";

const storage = multer.memoryStorage();

const upload = multer({
  storage,

 limits: {
  fileSize: 50 * 1024 * 1024,
  files: 1,
},
  fileFilter: (req, file, callback) => {
    const isPdf =
      file.mimetype === "application/pdf" &&
      file.originalname.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      return callback(
        new Error("Only PDF files are allowed.")
      );
    }

    callback(null, true);
  },
});

export const uploadMenuPdf = (req, res, next) => {
  console.log("[UPLOAD 2] Multer started receiving file");

  upload.single("file")(req, res, (error) => {
    if (error) {
      console.error("[UPLOAD ERROR] Multer:", {
        message: error.message,
        code: error.code,
      });

      const message =
        error.code === "LIMIT_FILE_SIZE"
          ? "PDF must not exceed 50 MB."
          : error.message;

      return res.status(400).json({
        success: false,
        message,
      });
    }

    console.log("[UPLOAD 2] Multer finished");

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a PDF menu.",
      });
    }

    const pdfSignature = req.file.buffer
      .subarray(0, 5)
      .toString("ascii");

    if (pdfSignature !== "%PDF-") {
      return res.status(400).json({
        success: false,
        message: "The uploaded file is not a valid PDF.",
      });
    }

    next();
  });
};