const Cart = require("../models/Cart");
const cartService = require("../services/cartService");

const getCart = async (req, res) => {
  try {
    const cart = await cartService.getCart(req.params.userId);
    return res.json(cart || { userId: req.params.userId, items: [] });
  } catch (e) {
    return res.status(500).json({ message: "Failed to get cart" });
  }
};

const addToCart = async (req, res) => {
  try {
    const { userId, productId, size, quantity } = req.body;
    if (!userId || !productId) return res.status(400).json({ message: "userId & productId required" });
    const updated = await cartService.addItem({ userId, productId, size, quantity: Number(quantity) || 1 });
    return res.json(updated);
  } catch (e) {
    return res.status(500).json({ message: "Failed to add to cart" });
  }
};

const updateQuantity = async (req, res) => {
  try {
    const { userId, productId, size, quantity } = req.body;
    const updated = await cartService.updateQty({ userId, productId, size, quantity: Number(quantity) || 1 });
    if (!updated) return res.status(404).json({ message: "Cart/item not found" });
    return res.json(updated);
  } catch (e) {
    return res.status(500).json({ message: "Failed to update quantity" });
  }
};

const removeFromCart = async (req, res) => {
  try {
    const { userId, productId, size } = req.body;
    const updated = await cartService.removeItem({ userId, productId, size });
    if (!updated) return res.status(404).json({ message: "Cart/item not found" });
    return res.json(updated);
  } catch (e) {
    return res.status(500).json({ message: "Failed to remove item" });
  }
};

const clearCart = async (req, res) => {
  try {
    const updated = await cartService.clearCart(req.params.userId);
    if (!updated) return res.status(404).json({ message: "Cart not found" });
    return res.json(updated);
  } catch (e) {
    return res.status(500).json({ message: "Failed to clear cart" });
  }
};
const getAllCarts = async (req, res) => {
  try {
    const carts = await Cart.find(); // Remove populate for now
    res.json(carts);
  } catch (e) {
    console.error("Cart fetch error:", e);
    res.status(500).json({ message: "Failed to fetch all carts", error: e.message });
  }
};
module.exports = { getCart, addToCart, updateQuantity, removeFromCart, clearCart,getAllCarts };
