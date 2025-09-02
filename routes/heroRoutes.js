const express = require('express');
const router = express.Router();
const heroController = require('../controllers/heroController');
const multer = require('multer');
const path = require('path');

// Multer config
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, `${Date.now()}${path.extname(file.originalname)}`)
});

const upload = multer({ storage });

// Routes
router.get('/getall', heroController.getAll);
router.post('/post', upload.single('image'), heroController.create);
router.put('/:id', upload.single('image'), heroController.update);
router.delete('/:id', heroController.delete);

module.exports = router;
