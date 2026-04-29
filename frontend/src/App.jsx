import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import ProductPage from './pages/ProductPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderConfirmation from './pages/OrderConfirmation';
import WishlistPage from './pages/WishlistPage';
import OrderHistory from './pages/OrderHistory';
import AdminPanel from './pages/AdminPanel';
import './index.css';

function App() {
  return (
    <Router>
      <CartProvider>
        <WishlistProvider>
          <div className="app">
            <Navbar />
            <main className="main-content">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/product/:id" element={<ProductPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/order/:id" element={<OrderConfirmation />} />
                <Route path="/wishlist" element={<WishlistPage />} />
                <Route path="/orders" element={<OrderHistory />} />
                <Route path="/admin" element={<AdminPanel />} />
              </Routes>
            </main>
            <footer className="footer-v2">
              <div className="footer-container">
                <div className="footer-top">
                  <div className="footer-brand">
                    <div className="footer-logo">
                      <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" fill="#22C55E" opacity="0.15"/>
                        <path d="M7 12c0-2.5 1.5-5 5-7 1.5 2 3 4 3 6.5S13.5 16 12 17c-2-1-5-2.5-5-5z" fill="#22C55E"/>
                      </svg>
                      <span className="footer-brand-text">Fresh<span className="brand-accent">Cart</span></span>
                    </div>
                    <p className="footer-tagline">Fresh groceries delivered to your doorstep in 30 minutes. Quality you can trust, prices you'll love.</p>
                  </div>
                  <div className="footer-links-group">
                    <h4 className="footer-links-title">Quick Links</h4>
                    <a href="/" className="footer-link">Home</a>
                    <a href="/cart" className="footer-link">Cart</a>
                    <a href="/wishlist" className="footer-link">Wishlist</a>
                    <a href="/orders" className="footer-link">My Orders</a>
                  </div>
                  <div className="footer-links-group">
                    <h4 className="footer-links-title">Categories</h4>
                    <a href="/" className="footer-link">Fruits</a>
                    <a href="/" className="footer-link">Vegetables</a>
                    <a href="/" className="footer-link">Dairy</a>
                    <a href="/" className="footer-link">Bakery</a>
                  </div>
                  <div className="footer-links-group">
                    <h4 className="footer-links-title">Support</h4>
                    <a href="/" className="footer-link">Help Center</a>
                    <a href="/" className="footer-link">Contact Us</a>
                    <a href="/" className="footer-link">Privacy Policy</a>
                    <a href="/" className="footer-link">Terms of Service</a>
                  </div>
                </div>
                <div className="footer-divider"></div>
                <div className="footer-bottom">
                  <p className="footer-copyright">© 2026 FreshCart — Fresh Groceries, Delivered with ❤️</p>
                  <div className="footer-social">
                    <a href="#" className="footer-social-btn" aria-label="Twitter">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"/></svg>
                    </a>
                    <a href="#" className="footer-social-btn" aria-label="Instagram">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
                    </a>
                    <a href="#" className="footer-social-btn" aria-label="Facebook">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
                    </a>
                  </div>
                </div>
              </div>
            </footer>
          </div>
        </WishlistProvider>
      </CartProvider>
    </Router>
  );
}

export default App;
