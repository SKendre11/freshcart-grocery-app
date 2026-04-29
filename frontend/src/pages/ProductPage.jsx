import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../services/api';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

export default function ProductPage() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { isInWishlist, addToWishlist, removeFromWishlist } = useWishlist();
  const [product, setProduct] = useState(null);
  const [recs, setRecs] = useState({ frequent: [], alsoLike: [] });
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getProduct(id).then((r) => setProduct(r.data));
    api.getRecommendations(id).then((r) => setRecs(r.data)).catch(() => {});
  }, [id]);

  if (!product) return <div className="page-loading">Loading...</div>;
  const wishlisted = isInWishlist(product.id);
  const outOfStock = product.stock !== undefined && product.stock <= 0;

  const handleAdd = async () => {
    if (outOfStock) return;
    setError('');
    try {
      await addToCart(product.id, qty);
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="product-detail-page">
      <Link to="/" className="back-link">← Back to Products</Link>
      <div className="detail-layout">
        <div className="detail-image-section">
          <img src={product.image} alt={product.name} className="detail-image" />
          {product.badge && <span className={`product-badge badge-${product.badge.toLowerCase().replace(/[\s%]/g, '')}`}>{product.badge}</span>}
          {outOfStock && (
            <div className="out-of-stock-overlay detail-oos-overlay">
              <span className="out-of-stock-label">Out of Stock</span>
            </div>
          )}
        </div>
        <div className="detail-info">
          <span className="detail-category">{product.category}</span>
          <h1>{product.name}</h1>
          <div className="product-rating detail-rating">
            {'★'.repeat(Math.floor(product.rating))}{'☆'.repeat(5 - Math.floor(product.rating))}
            <span className="rating-count">{product.rating} ({product.reviews} reviews)</span>
          </div>
          <div className="detail-price-row">
            <span className="detail-price">₹{product.price}</span>
            {product.discount > 0 && <><span className="original-price lg">₹{product.originalPrice}</span><span className="discount-tag">Save {product.discount}%</span></>}
          </div>
          <p className="detail-description">{product.description}</p>
          <p className="detail-unit">Sold: {product.unit}</p>

          {/* Stock Status */}
          <div className="detail-stock-status">
            {outOfStock ? (
              <span className="stock-indicator stock-indicator-out">🔴 Out of Stock</span>
            ) : product.stock !== undefined && product.stock <= 5 ? (
              <span className="stock-indicator stock-indicator-low">🟡 Only {product.stock} left — order soon!</span>
            ) : (
              <span className="stock-indicator stock-indicator-in">🟢 In Stock</span>
            )}
          </div>

          {error && <div className="form-error">{error}</div>}

          <div className="detail-actions">
            {!outOfStock && (
              <div className="quantity-control lg">
                <button onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
                <span className="quantity-display">{qty}</span>
                <button onClick={() => setQty(Math.min(product.stock || 99, qty + 1))}>+</button>
              </div>
            )}
            {outOfStock ? (
              <button className="add-to-cart-btn lg out-of-stock-btn" disabled>Out of Stock</button>
            ) : (
              <button className={`add-to-cart-btn lg ${added ? 'added' : ''}`} onClick={handleAdd}>{added ? '✓ Added to Cart!' : `Add to Cart — ₹${product.price * qty}`}</button>
            )}
            <button className={`wishlist-btn-lg ${wishlisted ? 'wishlisted' : ''}`} onClick={() => wishlisted ? removeFromWishlist(product.id) : addToWishlist(product.id)}>
              {wishlisted ? '❤️ In Wishlist' : '🤍 Add to Wishlist'}
            </button>
          </div>
        </div>
      </div>

      {recs.frequent.length > 0 && (
        <section className="recs-section">
          <h2>🛒 Frequently Bought Together</h2>
          <div className="recs-grid">
            {recs.frequent.map((p) => (
              <Link to={`/product/${p.id}`} key={p.id} className="rec-card">
                <img src={p.image} alt={p.name} /><h4>{p.name}</h4><span>₹{p.price}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
      {recs.alsoLike.length > 0 && (
        <section className="recs-section">
          <h2>💡 You May Also Like</h2>
          <div className="recs-grid">
            {recs.alsoLike.map((p) => (
              <Link to={`/product/${p.id}`} key={p.id} className="rec-card">
                <img src={p.image} alt={p.name} /><h4>{p.name}</h4><span>₹{p.price}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
