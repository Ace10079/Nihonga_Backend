const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  customerName: { type: String, required: true },
  items: [
    {
      productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
      productName: { type: String, required: true },
      size: { type: String },
      quantity: { type: Number, required: true, min: 1 },
      price: { type: Number, required: true }
    }
  ],
  address: {
    fullName: { type: String, required: true },
    phone: { type: String, required: true },
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true }
  },
  totalAmount: { type: Number, required: true },
  paymentMethod: { type: String, enum: ["COD", "Online"], default: "COD" },
  paymentStatus: { type: String, enum: ["pending", "paid", "failed", "refunded"], default: "pending" },

  // ✅ Current status
  orderStatus: { type: String, enum: ["placed", "confirmed", "shipped", "delivered", "cancelled"], default: "placed" },

  // ✅ Track history of status updates
  statusHistory: [
    {
      status: String,
      changedAt: { type: Date, default: Date.now },
      changedBy: String // e.g., "admin" or "system"
    }
  ],

  // ✅ Logs (extra notes or actions)
  logs: [
    {
      message: String,
      createdAt: { type: Date, default: Date.now }
    }
  ],

  notes: { type: String }
}, { timestamps: true });


module.exports = mongoose.model("Order", orderSchema);
