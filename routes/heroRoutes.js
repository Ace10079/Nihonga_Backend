const express = require("express");
const router = express.Router();
const heroController = require("../controllers/heroController");
const multer = require("multer");
const sharp = require("sharp");
const path = require("path");
const fs = require("fs");

// ========================
// Multer (memory storage)
// ========================
const storage = multer.memoryStorage();
const upload = multer({ storage });

// Ensure uploads folder exists
const uploadDir = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// ========================
// Image optimization middleware
// ========================
const optimizeImage = async (req, res, next) => {
  if (!req.file) return next();

  try {
    const outputPath = path.join(uploadDir, `${Date.now()}.webp`);

    await sharp(req.file.buffer)
      .resize({ width: 1200 }) // max width for hero images
      .webp({ quality: 80 })
      .toFile(outputPath);

    // Update req.file to reference optimized image
    req.file.filename = path.basename(outputPath);
    req.file.path = outputPath;

    next();
  } catch (error) {
    console.error("Sharp optimization error:", error);
    next(error); // Pass to error handler
  }
};

// ========================
// Routes
// ========================
router.get("/getall", heroController.getAll);
router.post("/post", upload.single("image"), optimizeImage, heroController.create);
router.put("/:id", upload.single("image"), optimizeImage, heroController.update);
router.delete("/:id", heroController.delete);

// ========================
// Error handling
// ========================
router.use((error, req, res, next) => {
  res.status(500).json({ error: error.message });
});

module.exports = router;
