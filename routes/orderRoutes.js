const express = require("express");
const Order = require("../models/Order");
const router = express.Router();
const {
  placeOrder,
  getOrdersByUser,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
  refundOrder,
  generateInvoice
} = require("../controllers/orderController");

// Place order
router.post("/place", placeOrder);

// Get orders of a user
router.get("/user/:userId", getOrdersByUser);

// Get single order
// Get all orders (for admin dashboard)
router.get("/getall", async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch all orders", error: error.message });
  }
});

// Get single order (keep this last)
router.get("/:id", getOrderById);

// Update order status
router.put("/:id/status", updateOrderStatus);

// Cancel order
router.put("/:id/cancel", cancelOrder);

// Refund order
router.put("/:id/refund", refundOrder);

// Download invoice
router.get("/:id/invoice", generateInvoice);


  
module.exports = router;
