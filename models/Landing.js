const mongoose = require('mongoose');

const landingSchema = new mongoose.Schema({
  heros: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Hero' }],
  collections: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Collection' }],
  bestSellers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
}, { timestamps: true });

module.exports = mongoose.model('Landing', landingSchema);
