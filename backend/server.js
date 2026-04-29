const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

// CORS — allow Vercel frontend + localhost
const allowedOrigins = process.env.FRONTEND_URL
  ? [process.env.FRONTEND_URL, 'http://localhost:5173', 'http://localhost:3000']
  : ['http://localhost:5173', 'http://localhost:3000'];
app.use(cors({ origin: allowedOrigins, methods: ['GET', 'POST', 'PUT', 'DELETE'], credentials: true }));
app.use(express.json());
app.use((req, res, next) => { console.log(`${new Date().toISOString()} | ${req.method} ${req.url}`); next(); });

// Load routes with error handling
let productRoutes, cartRoutes, orderRoutes, wishlistRoutes;
try {
  productRoutes = require('./routes/products');
  cartRoutes = require('./routes/cart');
  orderRoutes = require('./routes/orders');
  wishlistRoutes = require('./routes/wishlist');
  console.log('✅ All routes loaded successfully');
} catch (err) {
  console.error('❌ Failed to load routes:', err.message);
  console.error(err.stack);
}

// Root route
app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'FreshCart API is running 🛒', endpoints: ['/api/health', '/api/products', '/api/cart', '/api/orders', '/api/wishlist'] });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'FreshCart API is running 🛒' });
});

// Mount routes
if (productRoutes) app.use('/api/products', productRoutes);
if (cartRoutes) app.use('/api/cart', cartRoutes);
if (orderRoutes) app.use('/api/orders', orderRoutes);
if (wishlistRoutes) app.use('/api/wishlist', wishlistRoutes);

// Admin stats
app.get('/api/admin/stats', (req, res) => {
  if (orderRoutes && orderRoutes.getStats) {
    res.json({ success: true, data: orderRoutes.getStats() });
  } else {
    res.json({ success: true, data: { totalOrders: 0, totalRevenue: 0, totalProducts: 0, recentOrders: [] } });
  }
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err.message);
  res.status(500).json({ success: false, message: 'Internal server error', error: err.message });
});

app.listen(PORT, () => {
  console.log(`\n🛒 FreshCart API — http://localhost:${PORT}\n`);
});
