import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { api } from '../services/api';

export default function CartPage() {
  const { cart, updateQuantity, removeItem, clearCart } = useCart();
  const [budget, setBudget] = useState('');
  const [budgetItems, setBudgetItems] = useState(null);

  const handleBudget = async () => {
    if (!budget || parseFloat(budget) <= 0) return;
    const res = await api.getBudgetSuggestions(budget);
    setBudgetItems(res.data);
  };

  if (cart.items.length === 0) {
    return (
      <div className="cart-page"><div className="empty-cart">
        <span className="empty-cart-icon">🛒</span><h2>Your cart is empty</h2>
        <p>Looks like you haven't added any items yet.</p>
        <Link to="/" className="continue-shopping-btn">Browse Products</Link>
      </div></div>
    );
  }

  return (
    <div className="cart-page">
      <div className="cart-header">
        <h1>Shopping Cart</h1>
        <button className="clear-cart-btn" onClick={clearCart}>🗑️ Clear All</button>
      </div>
      <div className="cart-layout">
        <div className="cart-items-list">
          {cart.items.map((item) => (
            <div key={item.productId} className="cart-item">
              <div className="cart-item-image">
                {item.product?.image ? <img src={item.product.image} alt={item.product.name} /> : <span className="cart-item-emoji">🛒</span>}
              </div>
              <div className="cart-item-details">
                <h3>{item.product?.name}</h3>
                <p className="cart-item-unit">{item.product?.unit}</p>
                <p className="cart-item-price">₹{item.product?.price} each</p>
              </div>
              <div className="cart-item-actions">
                <div className="quantity-control">
                  <button onClick={() => updateQuantity(item.productId, item.quantity - 1)} disabled={item.quantity <= 1}>−</button>
                  <span className="quantity-display">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.productId, item.quantity + 1)}>+</button>
                </div>
                <p className="cart-item-subtotal">₹{item.subtotal.toFixed(0)}</p>
                <button className="remove-item-btn" onClick={() => removeItem(item.productId)}>✕</button>
              </div>
            </div>
          ))}
        </div>
        <div className="cart-sidebar">
          <div className="cart-summary">
            <h3>Order Summary</h3>
            <div className="summary-row"><span>Items ({cart.itemCount})</span><span>₹{cart.total.toFixed(0)}</span></div>
            <div className="summary-row"><span>Delivery</span><span className="free-delivery">FREE</span></div>
            <hr />
            <div className="summary-row total"><span>Total</span><span>₹{cart.total.toFixed(0)}</span></div>
            <Link to="/checkout" className="checkout-btn">Proceed to Checkout</Link>
            <Link to="/" className="continue-link">← Continue Shopping</Link>
          </div>
          <div className="budget-mode">
            <h3>💰 Budget Mode</h3>
            <p>Enter your budget and we'll suggest items!</p>
            <div className="budget-input-row">
              <input type="number" placeholder="Enter budget ₹" value={budget} onChange={(e) => setBudget(e.target.value)} className="budget-input" />
              <button onClick={handleBudget} className="budget-btn">Go</button>
            </div>
            {budgetItems && (
              <div className="budget-results">
                <p className="budget-summary">We found <strong>{budgetItems.items.length} items</strong> within ₹{budgetItems.budget} (Total: ₹{budgetItems.total})</p>
                {budgetItems.items.map((p) => (
                  <div key={p.id} className="budget-item">
                    <span>{p.name}</span><span>₹{p.price}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
