import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { useCart } from '../context/CartContext';

const STATUS_STEPS = ['placed', 'packed', 'out_for_delivery', 'delivered'];
const STATUS_LABELS = { placed: 'Placed', packed: 'Packed', out_for_delivery: 'Out for Delivery', delivered: 'Delivered' };
const STATUS_ICONS = { placed: '📋', packed: '📦', out_for_delivery: '🚚', delivered: '✅' };

export default function OrderHistory() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  useEffect(() => { api.getOrders().then((r) => { setOrders(r.data); setLoading(false); }).catch(() => setLoading(false)); }, []);

  const buyAgain = async (order) => {
    for (const item of order.items) { await addToCart(item.productId, item.quantity); }
    alert('Items added to cart!');
  };

  if (loading) return <div className="page-loading">Loading orders...</div>;
  if (orders.length === 0) return (
    <div className="orders-page"><div className="empty-cart"><span className="empty-cart-icon">📦</span><h2>No orders yet</h2><p>Your order history will appear here.</p><Link to="/" className="continue-shopping-btn">Start Shopping</Link></div></div>
  );

  return (
    <div className="orders-page">
      <h1>Order History</h1>
      {orders.map((order) => {
        const stepIdx = STATUS_STEPS.indexOf(order.status);
        return (
          <div key={order.id} className="order-history-card">
            <div className="order-history-header">
              <div><h3>Order #{order.id.slice(0, 8).toUpperCase()}</h3><p className="order-date">{new Date(order.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p></div>
              <div className="order-header-right"><span className={`status-pill status-${order.status}`}>{STATUS_LABELS[order.status]}</span><span className="order-total-pill">₹{order.total.toFixed(0)}</span></div>
            </div>
            <div className="status-tracker">
              {STATUS_STEPS.map((s, i) => (
                <div key={s} className={`status-step ${i <= stepIdx ? 'completed' : ''} ${i === stepIdx ? 'current' : ''}`}>
                  <div className="step-dot">{STATUS_ICONS[s]}</div>
                  <span className="step-label">{STATUS_LABELS[s]}</span>
                  {i < STATUS_STEPS.length - 1 && <div className={`step-line ${i < stepIdx ? 'filled' : ''}`} />}
                </div>
              ))}
            </div>
            <p className="delivery-estimate">🕐 Estimated: {order.estimatedDelivery}</p>
            <div className="order-items-preview">
              {order.items.map((item, i) => (
                <div key={i} className="order-item-mini">
                  {item.image && <img src={item.image} alt={item.name} className="order-item-thumb" />}
                  <span>{item.name} × {item.quantity}</span><span className="item-subtotal">₹{item.subtotal.toFixed(0)}</span>
                </div>
              ))}
            </div>
            <div className="order-history-actions">
              <button className="buy-again-btn" onClick={() => buyAgain(order)}>🔄 Buy Again</button>
              <Link to={`/order/${order.id}`} className="view-detail-link">View Details →</Link>
            </div>
          </div>
        );
      })}
    </div>
  );
}
