const express = require('express');
const router = express.Router();
const {
  addToWishlist,
  removeFromWishlist,
  getWishlist
} = require('../controllers/wishlistController');

// Add product to wishlist
router.post('/add', addToWishlist);

// Remove product from wishlist
router.post('/remove', removeFromWishlist);

// Get wishlist of a user
router.get('/:userId', getWishlist);

module.exports = router;
