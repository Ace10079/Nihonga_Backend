const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const sharp = require('sharp');
const fs = require('fs');
const {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct
} = require('../controllers/productController');
const Product = require('../models/Product');
// Multer setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

// Image optimization middleware for hero & showcase images
const optimizeProductImages = async (req, res, next) => {
  if (!req.files) return next();

  try {
    // Process heroImage
    if (req.files.heroImage) {
      const file = req.files.heroImage[0];
      const filePath = path.join(__dirname, '..', file.path);
      const optimizedPath = path.join('uploads', `optimized-${Date.now()}.webp`);

      await sharp(filePath)
        .resize({ width: 1200 })
        .toFormat('webp')
        .webp({ quality: 80 })
        .toFile(optimizedPath);

      fs.unlinkSync(filePath);
      file.path = optimizedPath;
      file.filename = path.basename(optimizedPath);
    }

    // Process showcaseImages
    if (req.files.showcaseImages) {
      for (let i = 0; i < req.files.showcaseImages.length; i++) {
        const file = req.files.showcaseImages[i];
        const filePath = path.join(__dirname, '..', file.path);
        const optimizedPath = path.join('uploads', `optimized-${Date.now()}-${i}.webp`);

        await sharp(filePath)
          .resize({ width: 1000 })
          .toFormat('webp')
          .webp({ quality: 80 })
          .toFile(optimizedPath);

        fs.unlinkSync(filePath);
        file.path = optimizedPath;
        file.filename = path.basename(optimizedPath);
      }
    }

    next();
  } catch (error) {
    console.error('Sharp optimization error:', error);
    next(); // Don't block request if optimization fails
  }
};

router.post(
  '/post',
  upload.fields([
    { name: 'heroImage', maxCount: 1 },
    { name: 'showcaseImages', maxCount: 5 }
  ]),
  optimizeProductImages,
  createProduct
);

router.get('/getall', getProducts);
router.get('/get/:id', getProductById);

router.put(
  '/update/:id',
  upload.fields([
    { name: 'heroImage', maxCount: 1 },
    { name: 'showcaseImages', maxCount: 5 }
  ]),
  optimizeProductImages,
  updateProduct
);
router.get('/collection/:id', async (req, res) => {
  try {
    const products = await Product.find({ collection: req.params.id });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


router.delete('/delete/:id', deleteProduct);

module.exports = router;
