const express = require('express');
const router = express.Router();
const multer = require('multer');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');
const {
  createCollection,
  getCollections,
  getCollectionById,
  updateCollection,
  deleteCollection
} = require('../controllers/collectionController');
const Collection = require('../models/Collection');

// Multer setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/'); // ensure this folder exists
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// Image compression middleware
const compressImage = async (req, res, next) => {
  try {
    if (!req.file) return next();

    const inputPath = req.file.path;
    const compressedName = `${Date.now()}-compressed.webp`;
    const outputPath = path.join('uploads', compressedName);

    await sharp(inputPath)
      .resize({ width: 1200 }) // Adjust max width
      .webp({ quality: 80 }) // Compression
      .toFile(outputPath);

    fs.unlinkSync(inputPath); // Delete original

    req.file.filename = compressedName;
    req.file.path = outputPath;
    next();
  } catch (error) {
    console.error('Image compression error:', error);
    next(error);
  }
};

// Routes
router.post('/post', upload.single('image'), compressImage, createCollection);
router.get('/getall', getCollections);
router.get('/get/:id', getCollectionById);

router.put('/update/:id', (req, res, next) => {
  const middleware = upload.single('image');
  middleware(req, res, async (err) => {
    if (err && err.code !== 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({ error: 'File upload error', details: err.message });
    }
    if (req.file) {
      await compressImage(req, res, next);
    } else {
      next();
    }
  });
}, updateCollection);

router.get('/getByName/:name', async (req, res) => {
  try {
    const collection = await Collection.findOne({
      name: new RegExp(`^${req.params.name}$`, 'i') // case-insensitive
    });
    if (!collection) return res.status(404).json({ message: 'Collection not found' });
    res.json(collection);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete('/delete/:id', deleteCollection);

module.exports = router;
