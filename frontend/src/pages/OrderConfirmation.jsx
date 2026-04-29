import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../services/api';

export default function OrderConfirmation() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getOrder(id).then((res) => { setOrder(res.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="order-page"><div className="loading-spinner">Loading...</div></div>;
  if (!order) return <div className="order-page"><div className="empty-cart"><h2>Order not found</h2><Link to="/" className="continue-shopping-btn">Go Home</Link></div></div>;

  return (
    <div className="order-page">
      <div className="order-success">
        <div className="success-icon-wrapper"><span className="success-icon">✓</span></div>
        <h1>Order Confirmed!</h1>
        <p className="order-id">Order #{order.id.slice(0, 8).toUpperCase()}</p>
        <p className="order-date">Placed on {new Date(order.createdAt).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
      </div>
      <div className="order-details-card">
        <h3>Order Details</h3>
        <div className="order-customer">
          <p><strong>Name:</strong> {order.customerName}</p>
          <p><strong>Email:</strong> {order.customerEmail}</p>
          {order.customerPhone && <p><strong>Phone:</strong> {order.customerPhone}</p>}
          {order.address && <p><strong>Address:</strong> {order.address}</p>}
        </div>
        <hr />
        <div className="order-items-list">
          {order.items.map((item, i) => (
            <div key={i} className="order-item-row">
              <span>{item.name} × {item.quantity}</span>
              <span>₹{item.subtotal.toFixed(0)}</span>
            </div>
          ))}
        </div>
        <hr />
        <div className="order-total-row"><span>Total ({order.itemCount} items)</span><span>₹{order.total.toFixed(0)}</span></div>
        <div className={`order-status status-${order.status}`}>Status: {order.status.toUpperCase()}</div>
      </div>
      <Link to="/" className="continue-shopping-btn">🛒 Continue Shopping</Link>
    </div>
  );
}
