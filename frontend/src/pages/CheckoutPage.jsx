import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

export default function CheckoutPage() {
  const { cart, placeOrder } = useCart();
  const navigate = useNavigate();
  const [form, setForm] = useState({ customerName: '', customerEmail: '', customerPhone: '', address: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.customerName || !form.customerEmail) {
      setError('Name and email are required'); return;
    }
    setSubmitting(true);
    setError('');
    try {
      const order = await placeOrder(form);
      navigate(`/order/${order.id}`);
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  };

  if (cart.items.length === 0) {
    return (
      <div className="checkout-page"><div className="empty-cart">
        <span className="empty-cart-icon">🛒</span><h2>Cart is empty</h2>
        <Link to="/" className="continue-shopping-btn">Browse Products</Link>
      </div></div>
    );
  }

  return (
    <div className="checkout-page">
      <h1>Checkout</h1>
      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={handleSubmit}>
          <h3>Delivery Details</h3>
          {error && <div className="form-error">{error}</div>}
          <div className="form-group">
            <label htmlFor="customerName">Full Name *</label>
            <input id="customerName" name="customerName" value={form.customerName} onChange={handleChange} placeholder="John Doe" required />
          </div>
          <div className="form-group">
            <label htmlFor="customerEmail">Email Address *</label>
            <input id="customerEmail" name="customerEmail" type="email" value={form.customerEmail} onChange={handleChange} placeholder="john@example.com" required />
          </div>
          <div className="form-group">
            <label htmlFor="customerPhone">Phone Number</label>
            <input id="customerPhone" name="customerPhone" type="tel" value={form.customerPhone} onChange={handleChange} placeholder="+1 (555) 123-4567" />
          </div>
          <div className="form-group">
            <label htmlFor="address">Delivery Address</label>
            <textarea id="address" name="address" value={form.address} onChange={handleChange} placeholder="123 Main St, City, State 12345" rows={3} />
          </div>
          <button type="submit" className="place-order-btn" disabled={submitting}>
            {submitting ? '⏳ Placing Order...' : `🛒 Place Order — ₹${cart.total.toFixed(0)}`}
          </button>
        </form>
        <div className="checkout-summary">
          <h3>Order Summary</h3>
          {cart.items.map((item) => (
            <div key={item.productId} className="checkout-item">
              <span>{item.product?.name} × {item.quantity}</span>
              <span>₹{item.subtotal.toFixed(0)}</span>
            </div>
          ))}
          <hr />
          <div className="checkout-total"><span>Total</span><span>₹{cart.total.toFixed(0)}</span></div>
        </div>
      </div>
    </div>
  );
}
