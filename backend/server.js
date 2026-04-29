const express = require('express');
const cors = require('cors');

const productRoutes = require('./routes/products');
const cartRoutes = require('./routes/cart');
const orderRoutes = require('./routes/orders');
const wishlistRoutes = require('./routes/wishlist');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:3000'], methods: ['GET', 'POST', 'PUT', 'DELETE'], credentials: true }));
app.use(express.json());
app.use((req, res, next) => { console.log(`${new Date().toISOString()} | ${req.method} ${req.url}`); next(); });

app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/wishlist', wishlistRoutes);

// Admin stats
app.get('/api/admin/stats', (req, res) => {
  res.json({ success: true, data: orderRoutes.getStats() });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'FreshCart API is running 🛒' });
});

app.listen(PORT, () => {
  console.log(`\n🛒 FreshCart API — http://localhost:${PORT}\n`);
});
