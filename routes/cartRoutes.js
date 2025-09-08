const express = require("express");
const router = express.Router();
const {
  getCart,
  addToCart,
  updateQuantity,
  removeFromCart,
  clearCart
} = require("../controllers/cartController");

// GET /api/cart/:userId
router.get("/:userId", getCart);

// POST /api/cart/add
router.post("/add", addToCart);

// PUT /api/cart/qty
router.put("/qty", updateQuantity);

// DELETE /api/cart/remove
router.delete("/remove", removeFromCart);

// DELETE /api/cart/clear/:userId
router.delete("/clear/:userId", clearCart);

module.exports = router;
