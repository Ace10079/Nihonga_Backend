const mongoose = require('mongoose');

const collectionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Collection name is required'],
      unique: true,
      trim: true
    },
    image: {
      type: String, // This will store the file path from multer
      required: [true, 'Collection image is required']
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Collection', collectionSchema);
