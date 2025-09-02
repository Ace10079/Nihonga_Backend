const Product = require('../models/Product');

// Get all products with stock information
const getStock = async (req, res) => {
  try {
    const { search, lowStock, outOfStock } = req.query;
    let filter = {};

    // Search filter
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Stock status filters
    if (lowStock === 'true') {
      filter.$expr = { $and: [{ $gt: ["$stock", 0] }, { $lte: ["$stock", "$lowStockThreshold"] }] };
    }

    if (outOfStock === 'true') {
      filter.stock = { $eq: 0 };
    }

    const products = await Product.find(filter)
      .populate('collection', 'name')
      .sort({ stock: 1, name: 1 });

    res.json(products);
  } catch (error) {
    console.error("Error in getStock:", error);
    res.status(500).json({ message: error.message });
  }
};

// Update product stock
const updateStock = async (req, res) => {
  try {
    const { id } = req.params;
    const { stock } = req.body;

    if (stock === undefined || stock < 0) {
      return res.status(400).json({ message: 'Valid stock quantity is required' });
    }

    const product = await Product.findByIdAndUpdate(
      id,
      { stock },
      { new: true, runValidators: true }
    ).populate('collection', 'name');

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json(product);
  } catch (error) {
    console.error("Error in updateStock:", error);
    res.status(500).json({ message: error.message });
  }
};

// Bulk update stock
const bulkUpdateStock = async (req, res) => {
  try {
    const { updates } = req.body;

    if (!Array.isArray(updates)) {
      return res.status(400).json({ message: 'Updates array is required' });
    }

    const bulkOperations = updates.map(update => ({
      updateOne: {
        filter: { _id: update.productId },
        update: { $set: { stock: update.stock } }
      }
    }));

    await Product.bulkWrite(bulkOperations);

    // Get updated products
    const productIds = updates.map(update => update.productId);
    const updatedProducts = await Product.find({ _id: { $in: productIds } })
      .populate('collection', 'name');

    res.json(updatedProducts);
  } catch (error) {
    console.error("Error in bulkUpdateStock:", error);
    res.status(500).json({ message: error.message });
  }
};

// Get stock summary
const getStockSummary = async (req, res) => {
  try {
    const totalProducts = await Product.countDocuments();
    const outOfStock = await Product.countDocuments({ stock: 0 });

    const lowStock = await Product.countDocuments({
      $expr: { $and: [{ $gt: ["$stock", 0] }, { $lte: ["$stock", "$lowStockThreshold"] }] }
    });

    const inStock = await Product.countDocuments({
      $expr: { $gt: ["$stock", "$lowStockThreshold"] }
    });

    res.json({
      totalProducts,
      outOfStock,
      lowStock,
      inStock
    });
  } catch (error) {
    console.error("Error in getStockSummary:", error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getStock,
  updateStock,
  bulkUpdateStock,
  getStockSummary
};
