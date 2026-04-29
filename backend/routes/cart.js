const express = require('express');
const router = express.Router();

// Load products dynamically to get latest stock values
let productRouter;
const getProducts = () => {
  if (!productRouter) productRouter = require('./products');
  return productRouter.getProducts();
};

// In-memory cart store
let cart = [];

// GET /api/cart — Get cart contents with calculated totals
router.get('/', (req, res) => {
  const products = getProducts();
  const cartWithDetails = cart.map((item) => {
    const product = products.find((p) => p.id === item.productId);
    return {
      ...item,
      product,
      subtotal: product ? +(product.price * item.quantity).toFixed(2) : 0,
    };
  });

  const total = cartWithDetails.reduce((sum, item) => sum + item.subtotal, 0);

  res.json({
    success: true,
    data: {
      items: cartWithDetails,
      itemCount: cart.reduce((sum, item) => sum + item.quantity, 0),
      total: +total.toFixed(2),
    },
  });
});

// POST /api/cart — Add item to cart
router.post('/', (req, res) => {
  const { productId, quantity = 1 } = req.body;

  if (!productId) {
    return res.status(400).json({ success: false, message: 'productId is required' });
  }

  const products = getProducts();
  const product = products.find((p) => p.id === productId);
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }

  // Stock check — prevent adding if out of stock
  if (product.stock !== undefined && product.stock <= 0) {
    return res.status(400).json({ success: false, message: `"${product.name}" is out of stock` });
  }

  // Stock check — prevent adding more than available stock
  const existing = cart.find((item) => item.productId === productId);
  const currentQty = existing ? existing.quantity : 0;
  if (product.stock !== undefined && (currentQty + quantity) > product.stock) {
    return res.status(400).json({
      success: false,
      message: `Only ${product.stock} of "${product.name}" available (${currentQty} already in cart)`,
    });
  }

  if (existing) {
    existing.quantity += quantity;
  } else {
    cart.push({ productId, quantity });
  }

  res.status(201).json({ success: true, message: 'Item added to cart', data: { productId, quantity: existing ? existing.quantity : quantity } });
});

// PUT /api/cart/:productId — Update cart item quantity
router.put('/:productId', (req, res) => {
  const { productId } = req.params;
  const { quantity } = req.body;

  if (!quantity || quantity < 0) {
    return res.status(400).json({ success: false, message: 'Valid quantity is required' });
  }

  const item = cart.find((i) => i.productId === productId);
  if (!item) {
    return res.status(404).json({ success: false, message: 'Item not in cart' });
  }

  if (quantity === 0) {
    cart = cart.filter((i) => i.productId !== productId);
    return res.json({ success: true, message: 'Item removed from cart' });
  }

  // Stock check on quantity update
  const products = getProducts();
  const product = products.find((p) => p.id === productId);
  if (product && product.stock !== undefined && quantity > product.stock) {
    return res.status(400).json({
      success: false,
      message: `Only ${product.stock} of "${product.name}" available`,
    });
  }

  item.quantity = quantity;
  res.json({ success: true, message: 'Cart updated', data: item });
});

// DELETE /api/cart/:productId — Remove item from cart
router.delete('/:productId', (req, res) => {
  const { productId } = req.params;
  const initialLength = cart.length;
  cart = cart.filter((i) => i.productId !== productId);

  if (cart.length === initialLength) {
    return res.status(404).json({ success: false, message: 'Item not in cart' });
  }

  res.json({ success: true, message: 'Item removed from cart' });
});

// DELETE /api/cart — Clear entire cart
router.delete('/', (req, res) => {
  cart = [];
  res.json({ success: true, message: 'Cart cleared' });
});

// Export cart for use by orders route
router.getCart = () => cart;
router.clearCart = () => { cart = []; };

module.exports = router;
