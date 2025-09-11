const express = require("express");
const router = express.Router();
const multer = require("multer");
const sharp = require("sharp");
const path = require("path");
const fs = require("fs");

const {
  createCollection,
  getCollections,
  getCollectionById,
  updateCollection,
  deleteCollection,
} = require("../controllers/collectionController");
const Collection = require("../models/Collection");

// ========================
// Multer setup (memory storage)
// ========================
const storage = multer.memoryStorage();
const upload = multer({ storage });

// Ensure uploads folder exists
const uploadDir = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// ========================
// Image compression middleware
// ========================
const compressImage = async (req, res, next) => {
  try {
    if (!req.file) return next();

    const outputPath = path.join(uploadDir, `${Date.now()}.webp`);

    // Convert to webp and resize
    await sharp(req.file.buffer)
      .resize({ width: 1200 }) // Resize width max 1200px
      .webp({ quality: 80 })   // Compress quality
      .toFile(outputPath);

    // Update req.file to point to new compressed file
    req.file.filename = path.basename(outputPath);
    req.file.path = outputPath;

    next();
  } catch (error) {
    console.error("Image compression error:", error);
    next(error);
  }
};

// ========================
// Routes
// ========================

// Create collection
router.post("/post", upload.single("image"), compressImage, createCollection);

// Get all collections
router.get("/getall", getCollections);

// Get single collection
router.get("/get/:id", getCollectionById);

// Update collection
router.put(
  "/update/:id",
  upload.single("image"),
  async (req, res, next) => {
    try {
      if (req.file) {
        await compressImage(req, res, () => {});
      }
      next();
    } catch (error) {
      res
        .status(400)
        .json({ error: "Image processing error", details: error.message });
    }
  },
  updateCollection
);

// Get by name (case-insensitive)
router.get("/getByName/:name", async (req, res) => {
  try {
    const collection = await Collection.findOne({
      name: new RegExp(`^${req.params.name}$`, "i"),
    });
    if (!collection) {
      return res.status(404).json({ message: "Collection not found" });
    }
    res.json(collection);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete collection
router.delete("/delete/:id", deleteCollection);

// ========================
// Error handling middleware
// ========================
router.use((error, req, res, next) => {
  res.status(500).json({ error: error.message });
});

module.exports = router;
