const express = require("express");
const router = express.Router();
const multer = require("multer");
const sharp = require("sharp");
const path = require("path");
const fs = require("fs");

const {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");
const Product = require("../models/Product");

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
// Image optimization middleware
// ========================
const optimizeProductImages = async (req, res, next) => {
  try {
    if (!req.files) return next();

    // Process heroImage
    if (req.files.heroImage) {
      const file = req.files.heroImage[0];
      const outputPath = path.join(uploadDir, `${Date.now()}-hero.webp`);

      await sharp(file.buffer)
        .resize({ width: 1200 })
        .webp({ quality: 80 })
        .toFile(outputPath);

      file.filename = path.basename(outputPath);
      file.path = outputPath;
    }

    // Process showcaseImages
    if (req.files.showcaseImages) {
      for (let i = 0; i < req.files.showcaseImages.length; i++) {
        const file = req.files.showcaseImages[i];
        const outputPath = path.join(uploadDir, `${Date.now()}-${i}.webp`);

        await sharp(file.buffer)
          .resize({ width: 1000 })
          .webp({ quality: 80 })
          .toFile(outputPath);

        file.filename = path.basename(outputPath);
        file.path = outputPath;
      }
    }

    next();
  } catch (error) {
    console.error("Sharp optimization error:", error);
    res.status(500).json({ error: "Image processing failed" });
  }
};

// ========================
// Routes
// ========================

// Create product
router.post(
  "/post",
  upload.fields([
    { name: "heroImage", maxCount: 1 },
    { name: "showcaseImages", maxCount: 5 },
  ]),
  optimizeProductImages,
  createProduct
);

// Get all products
router.get("/getall", getProducts);

// Get single product
router.get("/get/:id", getProductById);

// Update product
router.put(
  "/update/:id",
  upload.fields([
    { name: "heroImage", maxCount: 1 },
    { name: "showcaseImages", maxCount: 5 },
  ]),
  optimizeProductImages,
  updateProduct
);

// Get products by collection
router.get("/collection/:id", async (req, res) => {
  try {
    const products = await Product.find({ collection: req.params.id });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete product
router.delete("/delete/:id", deleteProduct);

// Error handling
router.use((error, req, res, next) => {
  res.status(500).json({ error: error.message });
});

module.exports = router;
