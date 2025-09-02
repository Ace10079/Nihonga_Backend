const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const {
  createCollection,
  getCollections,
  getCollectionById,
  updateCollection,
  deleteCollection
} = require('../controllers/collectionController');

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

// Routes
router.post('/post', upload.single('image'), createCollection);
router.get('/getall', getCollections);
router.get('/get/:id', getCollectionById);

// **Updated PUT route - image optional**
router.put('/update/:id', (req, res, next) => {
  // Handle file upload if it exists, else continue
  const middleware = upload.single('image');
  middleware(req, res, function (err) {
    if (err && err.code !== 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({ error: 'File upload error', details: err.message });
    }
    next();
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
