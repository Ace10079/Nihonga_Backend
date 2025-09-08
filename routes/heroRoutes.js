const express = require('express');
const router = express.Router();
const heroController = require('../controllers/heroController');
const multer = require('multer');
const path = require('path');
const sharp = require('sharp');
const fs = require('fs');

// Temporary Multer Storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, `${Date.now()}${path.extname(file.originalname)}`)
});

const upload = multer({ storage });

// Middleware to optimize uploaded image with Sharp
const optimizeImage = async (req, res, next) => {
  if (!req.file) return next();

  const filePath = path.join(__dirname, '..', req.file.path);
  const optimizedPath = path.join('uploads', `optimized-${Date.now()}.webp`);

  try {
    await sharp(filePath)
      .resize({ width: 1200 }) // Adjust max width for heroes
      .toFormat('webp')
      .webp({ quality: 80 })
      .toFile(optimizedPath);

    // Replace original file with optimized one
    fs.unlinkSync(filePath);
    req.file.path = optimizedPath;
    req.file.filename = path.basename(optimizedPath);

    next();
  } catch (error) {
    console.error('Sharp optimization error:', error);
    next(); // Continue without blocking request
  }
};

// Routes
router.get('/getall', heroController.getAll);
router.post('/post', upload.single('image'), optimizeImage, heroController.create);
router.put('/:id', upload.single('image'), optimizeImage, heroController.update);
router.delete('/:id', heroController.delete);

module.exports = router;
