const express = require('express');
const router = express.Router();
let products = require('../data/products.json');

// GET — List products with filters
router.get('/', (req, res) => {
  let filtered = [...products];
  const { category, search, minPrice, maxPrice, badge } = req.query;

  if (category && category !== 'All') {
    filtered = filtered.filter((p) => p.category.toLowerCase() === category.toLowerCase());
  }
  if (search) {
    const term = search.toLowerCase();
    filtered = filtered.filter((p) =>
      p.name.toLowerCase().includes(term) || p.description.toLowerCase().includes(term) || p.category.toLowerCase().includes(term)
    );
  }
  if (minPrice) filtered = filtered.filter((p) => p.price >= parseFloat(minPrice));
  if (maxPrice) filtered = filtered.filter((p) => p.price <= parseFloat(maxPrice));
  if (badge) filtered = filtered.filter((p) => p.badge === badge);

  res.json({ success: true, data: filtered, count: filtered.length });
});

// GET — Recommendations for a product
router.get('/recommendations/:id', (req, res) => {
  const product = products.find((p) => p.id === req.params.id);
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
  const recs = products.filter((p) => p.id !== product.id && p.category === product.category).slice(0, 4);
  const alsoLike = products.filter((p) => p.id !== product.id && p.category !== product.category)
    .sort(() => 0.5 - Math.random()).slice(0, 4);
  res.json({ success: true, data: { frequent: recs, alsoLike } });
});

// GET — Budget suggestions
router.get('/budget', (req, res) => {
  const amount = parseFloat(req.query.amount);
  if (!amount || amount <= 0) return res.status(400).json({ success: false, message: 'Valid amount required' });
  const sorted = [...products].sort((a, b) => a.price - b.price);
  const suggestions = [];
  let remaining = amount;
  for (const p of sorted) {
    if (p.price <= remaining) { suggestions.push(p); remaining -= p.price; }
    if (suggestions.length >= 10) break;
  }
  res.json({ success: true, data: { items: suggestions, total: +(amount - remaining).toFixed(2), remaining: +remaining.toFixed(2), budget: amount } });
});

// GET — Single product
router.get('/:id', (req, res) => {
  const product = products.find((p) => p.id === req.params.id);
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
  res.json({ success: true, data: product });
});

// POST — Add product (Admin)
router.post('/', (req, res) => {
  const { name, price, category, image, description, unit, stock } = req.body;

  // Validation: name, price, image required
  if (!name || !price || !category) {
    return res.status(400).json({ success: false, message: 'name, price, category required' });
  }
  if (!image) {
    return res.status(400).json({ success: false, message: 'image URL is required' });
  }

  // Duplicate image check
  const duplicateImage = products.find((p) => p.image === image);
  if (duplicateImage) {
    return res.status(400).json({ success: false, message: `Duplicate image URL — already used by "${duplicateImage.name}"` });
  }

  const newProduct = {
    id: String(Date.now()), name, price: parseFloat(price), originalPrice: parseFloat(price),
    discount: 0, category, image, description: description || '', unit: unit || 'each',
    inStock: true, badge: '', rating: 0, reviews: 0, tags: [],
    stock: parseInt(stock) || 50,
  };
  products.push(newProduct);
  res.status(201).json({ success: true, data: newProduct });
});

// PUT — Update product (Admin)
router.put('/:id', (req, res) => {
  const idx = products.findIndex((p) => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ success: false, message: 'Product not found' });

  // If image is being changed, check for duplicates
  if (req.body.image && req.body.image !== products[idx].image) {
    const duplicateImage = products.find((p) => p.image === req.body.image && p.id !== req.params.id);
    if (duplicateImage) {
      return res.status(400).json({ success: false, message: `Duplicate image URL — already used by "${duplicateImage.name}"` });
    }
  }

  // Update stock-related inStock flag
  const updatedStock = req.body.stock !== undefined ? parseInt(req.body.stock) : products[idx].stock;
  products[idx] = { ...products[idx], ...req.body, id: products[idx].id, stock: updatedStock, inStock: updatedStock > 0 };
  res.json({ success: true, data: products[idx] });
});

// DELETE — Delete product (Admin)
router.delete('/:id', (req, res) => {
  const idx = products.findIndex((p) => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ success: false, message: 'Product not found' });
  const deleted = products.splice(idx, 1);
  res.json({ success: true, data: deleted[0] });
});

// Expose products for use by other routes
router.getProducts = () => products;

module.exports = router;
