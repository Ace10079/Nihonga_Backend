const mongoose = require("mongoose");
const Order = require("../models/Order");
const Product = require("../models/Product");
const PDFDocument = require("pdfkit");

// ✅ Place a new order with stock reduction
exports.placeOrder = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { userId, customerName, items, address, totalAmount, paymentMethod, notes } = req.body;

    if (!items || items.length === 0) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ message: "Order must contain at least one item" });
    }

    // Reduce stock for each product
    for (const item of items) {
      const product = await Product.findById(item.productId).session(session);
      if (!product) {
        await session.abortTransaction();
        session.endSession();
        return res.status(404).json({ message: `Product not found: ${item.productName}` });
      }

      if (product.stock < item.quantity) {
        await session.abortTransaction();
        session.endSession();
        return res.status(400).json({ message: `Not enough stock for ${product.name}` });
      }

      product.stock -= item.quantity;
      await product.save({ session });
    }

    // Create order
    const order = new Order({
      userId,
      customerName,
      items,
      address,
      totalAmount,
      paymentMethod: paymentMethod || "COD",
      notes,
      statusHistory: [{ status: "placed", changedBy: "system" }]
    });

    await order.save({ session });
    await session.commitTransaction();
    session.endSession();

    res.status(201).json({ message: "Order placed successfully", order });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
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

// Update order status
exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, changedBy } = req.body;

    const order = await Order.findById(id);
    if (!order) return res.status(404).json({ message: "Order not found" });

    order.orderStatus = status;
    order.statusHistory.push({
      status,
      changedAt: new Date(),
      changedBy: changedBy || "admin",
    });

    await order.save();
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Cancel order
exports.cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Order.findById(id);

    if (!order) return res.status(404).json({ message: "Order not found" });
    if (["shipped", "delivered"].includes(order.orderStatus)) {
      return res.status(400).json({ message: "Cannot cancel shipped/delivered order" });
    }

    order.orderStatus = "cancelled";
    order.logs.push({ message: "Order cancelled by admin" });

    await order.save();
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: "Failed to cancel order", error: error.message });
  }
};

// Refund order
exports.refundOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Order.findById(id);

    if (!order) return res.status(404).json({ message: "Order not found" });

    // TODO: Call payment gateway API here (Stripe, Razorpay, etc.)
    order.paymentStatus = "refunded";
    order.logs.push({ message: "Refund processed by admin" });

    await order.save();
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: "Failed to refund order", error: error.message });
  }
};

// Generate invoice PDF
exports.generateInvoice = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Order.findById(id);
    if (!order) return res.status(404).json({ message: "Order not found" });

    const doc = new PDFDocument();
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename=invoice-${id}.pdf`);
    doc.pipe(res);

    doc.fontSize(18).text("Invoice", { align: "center" });
    doc.moveDown();
    doc.text(`Order ID: ${order._id}`);
    doc.text(`Customer: ${order.customerName}`);
    doc.text(`Total Amount: ₹${order.totalAmount}`);
    doc.moveDown();

    order.items.forEach(item => {
      doc.text(`${item.productName} (${item.size}) - Qty: ${item.quantity} × ₹${item.price}`);
    });

    doc.end();
  } catch (error) {
    res.status(500).json({ message: "Failed to generate invoice", error: error.message });
  }
};
