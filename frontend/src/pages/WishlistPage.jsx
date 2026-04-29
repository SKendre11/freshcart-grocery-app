import { Link } from 'react-router-dom';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';

export default function WishlistPage() {
  const { wishlist, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();

  if (wishlist.length === 0) {
    return (
      <div className="wishlist-page"><div className="empty-cart">
        <span className="empty-cart-icon">💛</span><h2>Your wishlist is empty</h2>
        <p>Save items you love for later!</p>
        <Link to="/" className="continue-shopping-btn">Browse Products</Link>
      </div></div>
    );
  }

  return (
    <div className="wishlist-page">
      <h1>My Wishlist <span className="badge-count">{wishlist.length}</span></h1>
      <div className="wishlist-grid">
        {wishlist.map((product) => (
          <div key={product.id} className="wishlist-card">
            <Link to={`/product/${product.id}`}>
              <img src={product.image} alt={product.name} className="wishlist-image" />
            </Link>
            <div className="wishlist-info">
              <h3>{product.name}</h3>
              <div className="price-group"><span className="product-price">₹{product.price}</span>
                {product.discount > 0 && <span className="original-price">₹{product.originalPrice}</span>}
              </div>
              <div className="wishlist-actions">
                <button className="add-to-cart-btn sm" onClick={() => addToCart(product.id)}>+ Add to Cart</button>
                <button className="remove-wishlist-btn" onClick={() => removeFromWishlist(product.id)}>✕ Remove</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
