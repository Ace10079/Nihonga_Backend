const express = require("express");
const router = express.Router();
const {
  getCart,
  addToCart,
  updateQuantity,
  removeFromCart,
  clearCart, getAllCarts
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
// routes/cartRoutes.js

router.get("/all", getAllCarts);

module.exports = router;
