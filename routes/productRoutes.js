const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct
} = require('../controllers/productController');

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

router.post(
  '/post',
  upload.fields([
    { name: 'heroImage', maxCount: 1 },
    { name: 'showcaseImages', maxCount: 5 }
  ]),
  createProduct
);

router.get('/getall', getProducts);
router.get('/get/:id', getProductById);
// Change this route to match what your frontend is calling
router.put('/update/:id', upload.fields([
  { name: 'heroImage', maxCount: 1 },
  { name: 'showcaseImages', maxCount: 5 }
]), updateProduct);
router.delete('/delete/:id', deleteProduct);

module.exports = router;
