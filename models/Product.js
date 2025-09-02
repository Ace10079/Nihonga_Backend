const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Product description is required']
    },
    sizes: {
      type: [String],
      required: true
    },
    price: {
      type: Number,
      required: [true, 'Price is required']
    },
    stock: {
      type: Number,
      required: true,
      default: 0,
      min: 0
    },
    collection: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Collection',
      required: [true, 'Collection is required']
    },
    heroImage: {
      type: String,
      required: [true, 'Hero image is required']
    },
    showcaseImages: {
      type: [String],
      default: []
    },
    lowStockThreshold: {
      type: Number,
      default: 10
    }
  },
  { timestamps: true }
);

// Add index for better performance on stock queries
productSchema.index({ stock: 1 });
productSchema.index({ collection: 1 });

module.exports = mongoose.model('Product', productSchema);