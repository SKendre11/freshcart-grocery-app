const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const cartRouter = require('./cart');

// We'll load products dynamically via the productRouter export
let productRouter;
const getProducts = () => {
  if (!productRouter) productRouter = require('./products');
  return productRouter.getProducts();
};

const orders = [];

// POST — Place order
router.post('/', (req, res) => {
  const { customerName, customerEmail, customerPhone, address, paymentMethod } = req.body;
  if (!customerName || !customerEmail) return res.status(400).json({ success: false, message: 'customerName and customerEmail required' });
  const cart = cartRouter.getCart();
  if (cart.length === 0) return res.status(400).json({ success: false, message: 'Cart is empty' });

  const products = getProducts();

  // Stock check — verify all items have sufficient stock before processing
  for (const item of cart) {
    const product = products.find((p) => p.id === item.productId);
    if (!product) {
      return res.status(400).json({ success: false, message: `Product ${item.productId} not found` });
    }
    if (product.stock !== undefined && product.stock < item.quantity) {
      return res.status(400).json({
        success: false,
        message: product.stock === 0
          ? `"${product.name}" is out of stock`
          : `"${product.name}" has only ${product.stock} left in stock (requested ${item.quantity})`,
      });
    }
  }

  const orderItems = cart.map((item) => {
    const product = products.find((p) => p.id === item.productId);
    return { productId: item.productId, name: product.name, price: product.price, image: product.image, quantity: item.quantity, subtotal: +(product.price * item.quantity).toFixed(2) };
  });
  const total = orderItems.reduce((sum, i) => sum + i.subtotal, 0);

  // Reduce stock for each ordered product
  for (const item of cart) {
    const product = products.find((p) => p.id === item.productId);
    if (product && product.stock !== undefined) {
      product.stock = Math.max(0, product.stock - item.quantity);
      product.inStock = product.stock > 0;
    }
  }

  const order = {
    id: uuidv4(), items: orderItems, total: +total.toFixed(2),
    totalAmount: +total.toFixed(2),
    itemCount: cart.reduce((s, i) => s + i.quantity, 0),
    status: 'placed', statusHistory: [{ status: 'placed', time: new Date().toISOString() }],
    estimatedDelivery: '30-45 minutes',
    userName: customerName,
    customerName, customerEmail, customerPhone: customerPhone || '', address: address || '',
    paymentMethod: paymentMethod || 'cod', paymentStatus: 'completed',
    createdAt: new Date().toISOString(),
  };

  orders.push(order);
  cartRouter.clearCart();
  res.status(201).json({ success: true, message: 'Order placed!', data: order });
});

// GET — All orders
router.get('/', (req, res) => {
  res.json({ success: true, data: orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)), count: orders.length });
});

// GET — Single order
router.get('/:id', (req, res) => {
  const order = orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
  res.json({ success: true, data: order });
});

// PUT — Update order status (Admin)
router.put('/:id/status', (req, res) => {
  const order = orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
  const { status } = req.body;
  const validStatuses = ['placed', 'packed', 'out_for_delivery', 'delivered'];
  if (!validStatuses.includes(status)) return res.status(400).json({ success: false, message: 'Invalid status. Valid: ' + validStatuses.join(', ') });
  order.status = status;
  order.statusHistory.push({ status, time: new Date().toISOString() });
  if (status === 'delivered') order.estimatedDelivery = 'Delivered';
  res.json({ success: true, data: order });
});

// GET — Admin stats
router.getStats = () => {
  const products = getProducts();
  return {
    totalOrders: orders.length,
    totalRevenue: +orders.reduce((s, o) => s + o.total, 0).toFixed(2),
    totalProducts: products.length,
    recentOrders: orders.slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5),
  };
};

module.exports = router;
