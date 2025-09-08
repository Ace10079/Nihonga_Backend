const Order = require("../models/Order");

// Place a new order
exports.placeOrder = async (req, res) => {
  try {
    const { userId, customerName, items, address, totalAmount, paymentMethod, notes } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: "Order must contain at least one item" });
    }

    const order = new Order({
      userId,
      customerName,
      items,
      address,
      totalAmount,
      paymentMethod: paymentMethod || "COD",
      notes
    });

    await order.save();
    res.status(201).json({ message: "Order placed successfully", order });
  } catch (error) {
    console.error("Place Order Error:", error);
    res.status(500).json({ message: "Failed to place order", error: error.message });
  }
};

// Get all orders for a user
exports.getOrdersByUser = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.params.userId }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch user orders", error: error.message });
  }
};

// Get a single order by ID
exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch order", error: error.message });
  }
};
