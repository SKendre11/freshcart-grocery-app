const express = require('express');
const router = express.Router();
const products = require('../data/products.json');

// In-memory wishlist
let wishlist = [];

// GET /api/wishlist
router.get('/', (req, res) => {
  const items = wishlist.map((pid) => products.find((p) => p.id === pid)).filter(Boolean);
  res.json({ success: true, data: items, count: items.length });
});

// POST /api/wishlist
router.post('/', (req, res) => {
  const { productId } = req.body;
  if (!productId) return res.status(400).json({ success: false, message: 'productId required' });
  if (wishlist.includes(productId)) return res.json({ success: true, message: 'Already in wishlist' });
  wishlist.push(productId);
  res.status(201).json({ success: true, message: 'Added to wishlist' });
});

// DELETE /api/wishlist/:productId
router.delete('/:productId', (req, res) => {
  const before = wishlist.length;
  wishlist = wishlist.filter((id) => id !== req.params.productId);
  if (wishlist.length === before) return res.status(404).json({ success: false, message: 'Not in wishlist' });
  res.json({ success: true, message: 'Removed from wishlist' });
});

module.exports = router;
