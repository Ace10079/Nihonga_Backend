const express = require('express');
const router = express.Router();
const {
  getStock,
  updateStock,
  bulkUpdateStock,
  getStockSummary
} = require('../controllers/stockController');

// GET /api/stock - Get all products with stock info
router.get('/getall', getStock);

// PUT /api/stock/:id - Update stock for a single product
router.put('/update/:id', updateStock);

// PUT /api/stock/bulk - Bulk update stock
router.put('/bulk/update', bulkUpdateStock);

// GET /api/stock/summary - Get stock summary
router.get('/summary', getStockSummary);

module.exports = router;