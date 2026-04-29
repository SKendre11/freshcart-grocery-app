import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { isInWishlist, addToWishlist, removeFromWishlist } = useWishlist();
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const wishlisted = isInWishlist(product.id);
  const outOfStock = product.stock !== undefined && product.stock <= 0;

  const handleAdd = async (e) => {
    e.preventDefault();
    if (outOfStock) return;
    setAdding(true);
    try {
      await addToCart(product.id);
      setAdded(true);
      setTimeout(() => setAdded(false), 1500);
    } catch (err) {
      console.error(err);
    }
    setAdding(false);
  };

  const toggleWishlist = (e) => {
    e.preventDefault();
    wishlisted ? removeFromWishlist(product.id) : addToWishlist(product.id);
  };

  return (
    <Link to={`/product/${product.id}`} className={`product-card ${outOfStock ? 'out-of-stock-card' : ''}`}>
      <div className="product-image-wrapper">
        <img src={product.image} alt={product.name} className="product-image" loading="lazy" />
        {product.badge && <span className={`product-badge badge-${product.badge.toLowerCase().replace(/[\s%]/g, '')}`}>{product.badge}</span>}
        <span className="product-category-tag">{product.category}</span>
        <button className={`wishlist-btn ${wishlisted ? 'wishlisted' : ''}`} onClick={toggleWishlist} title={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}>
          {wishlisted ? '❤️' : '🤍'}
        </button>
        {outOfStock && (
          <div className="out-of-stock-overlay">
            <span className="out-of-stock-label">Out of Stock</span>
          </div>
        )}
      </div>
      <div className="product-info">
        <h3 className="product-name">{product.name}</h3>
        <div className="product-rating">
          {'★'.repeat(Math.floor(product.rating || 0))}{'☆'.repeat(5 - Math.floor(product.rating || 0))}
          <span className="rating-count">({product.reviews || 0})</span>
        </div>
        <p className="product-description">{product.description}</p>
        <div className="product-meta">
          <div className="price-group">
            <span className="product-price">₹{product.price}</span>
            {product.discount > 0 && <span className="original-price">₹{product.originalPrice}</span>}
          </div>
          <span className="product-unit">{product.unit}</span>
        </div>
        {outOfStock ? (
          <button className="add-to-cart-btn out-of-stock-btn" disabled>Out of Stock</button>
        ) : (
          <button className={`add-to-cart-btn ${added ? 'added' : ''}`} onClick={handleAdd} disabled={adding || added}>
            {added ? '✓ Added!' : adding ? 'Adding...' : '+ Add to Cart'}
          </button>
        )}
      </div>
    </Link>
  );
}
