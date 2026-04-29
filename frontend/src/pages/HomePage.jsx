import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import ProductCard from '../components/ProductCard';

const categories = ['All', 'Fruits', 'Vegetables', 'Dairy', 'Bakery', 'Beverages', 'Snacks'];

const categoryImages = {
  Fruits: 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?w=400&h=300&fit=crop',
  Vegetables: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400&h=300&fit=crop',
  Dairy: 'https://images.unsplash.com/photo-1628088062854-d1870b4553da?w=400&h=300&fit=crop',
  Bakery: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&h=300&fit=crop',
  Beverages: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=400&h=300&fit=crop',
  Snacks: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?w=400&h=300&fit=crop',
};

const categoryDescriptions = {
  Fruits: 'Fresh & seasonal',
  Vegetables: 'Farm picked daily',
  Dairy: 'Pure & natural',
  Bakery: 'Baked fresh today',
  Beverages: 'Refreshing drinks',
  Snacks: 'Tasty munchies',
};

const trustFeatures = [
  {
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"/>
        <polyline points="12,6 12,12 16,14"/>
      </svg>
    ),
    title: '30 Min Delivery',
    desc: 'Get your order delivered in just 30 minutes or less',
  },
  {
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="12" y1="1" x2="12" y2="23"/>
        <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
      </svg>
    ),
    title: 'Best Prices',
    desc: 'Guaranteed lowest prices on all groceries, every day',
  },
  {
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
        <path d="M9 12l2 2 4-4"/>
      </svg>
    ),
    title: '100% Fresh',
    desc: 'Farm-fresh produce sourced directly from local farmers',
  },
];

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const bestSellersRef = useRef(null);
  const productsRef = useRef(null);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = {};
        if (activeCategory !== 'All') params.category = activeCategory;
        if (search) params.search = search;
        const res = await api.getProducts(params);
        setProducts(res.data);
      } catch (err) {
        console.error(err);
      } finally { setLoading(false); }
    };
    const debounce = setTimeout(fetchProducts, 300);
    return () => clearTimeout(debounce);
  }, [activeCategory, search]);

  const bestSellers = products.filter(p => p.badge === 'Best Seller' || p.rating >= 4.7);

  const scrollBestSellers = (direction) => {
    if (bestSellersRef.current) {
      const scrollAmount = 320;
      bestSellersRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const scrollToProducts = () => {
    productsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleCategoryClick = (cat) => {
    setActiveCategory(cat);
    setTimeout(() => {
      productsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  return (
    <div className="home-page">
      {/* ===== HERO SECTION ===== */}
      <section className="hero-section">
        <div className="hero-bg-pattern"></div>
        <div className="hero-bg-circles">
          <div className="hero-circle hero-circle-1"></div>
          <div className="hero-circle hero-circle-2"></div>
          <div className="hero-circle hero-circle-3"></div>
        </div>
        <div className="hero-content">
          <div className="hero-badge-pill">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12,6 12,12 16,14"/></svg>
            Delivery in 30 minutes
          </div>
          <h1 className="hero-title">
            Fresh Groceries<br/>
            <span className="hero-accent">Delivered in 30 Minutes</span>
          </h1>
          <p className="hero-subtitle">
            Farm-fresh produce, artisan bakery, and everyday essentials delivered straight to your doorstep. Quality you can trust.
          </p>
          <div className="hero-search-wrapper">
            <svg className="hero-search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"/>
              <path d="M21 21l-4.35-4.35"/>
            </svg>
            <input
              type="text"
              className="hero-search-input"
              placeholder="Search for fruits, vegetables, dairy..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button className="hero-search-clear" onClick={() => setSearch('')}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            )}
          </div>
          <button className="hero-cta-btn" onClick={scrollToProducts}>
            Start Shopping
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12"/>
              <polyline points="12,5 19,12 12,19"/>
            </svg>
          </button>
        </div>
      </section>

      {/* ===== CATEGORY SECTION ===== */}
      <section className="categories-section-v2">
        <div className="section-container">
          <div className="section-title-row">
            <h2 className="section-title">Shop by Category</h2>
            <p className="section-subtitle">Browse our wide selection of fresh groceries</p>
          </div>
          <div className="category-cards-grid">
            {Object.entries(categoryImages).map(([cat, img]) => (
              <button
                key={cat}
                className={`category-card-v2 ${activeCategory === cat ? 'active' : ''}`}
                onClick={() => handleCategoryClick(cat)}
              >
                <div className="category-card-img-wrapper">
                  <img src={img} alt={cat} className="category-card-img" loading="lazy" />
                  <div className="category-card-overlay"></div>
                </div>
                <div className="category-card-info">
                  <h3 className="category-card-title">{cat}</h3>
                  <p className="category-card-desc">{categoryDescriptions[cat]}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ===== BEST SELLERS SECTION ===== */}
      {bestSellers.length > 0 && (
        <section className="bestsellers-section">
          <div className="section-container">
            <div className="section-title-row">
              <div>
                <h2 className="section-title">Best Sellers</h2>
                <p className="section-subtitle">Our most popular products loved by customers</p>
              </div>
              <div className="scroll-arrows">
                <button className="scroll-arrow-btn" onClick={() => scrollBestSellers('left')} aria-label="Scroll left">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="15,18 9,12 15,6"/>
                  </svg>
                </button>
                <button className="scroll-arrow-btn" onClick={() => scrollBestSellers('right')} aria-label="Scroll right">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="9,6 15,12 9,18"/>
                  </svg>
                </button>
              </div>
            </div>
            <div className="bestsellers-scroll" ref={bestSellersRef}>
              {bestSellers.map((p) => (
                <div className="bestseller-card-wrapper" key={p.id}>
                  <ProductCard product={p} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ===== TRUST SECTION ===== */}
      <section className="trust-section">
        <div className="section-container">
          <div className="trust-grid">
            {trustFeatures.map((f, i) => (
              <div className="trust-card" key={i}>
                <div className="trust-icon-wrapper">{f.icon}</div>
                <h3 className="trust-title">{f.title}</h3>
                <p className="trust-desc">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== PRODUCTS SECTION ===== */}
      <section className="products-section" ref={productsRef}>
        <div className="section-container">
          <div className="section-title-row">
            <div>
              <h2 className="section-title">{activeCategory === 'All' ? 'All Products' : activeCategory}</h2>
              <p className="section-subtitle">{products.length} items available</p>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="categories-scroll">
            {categories.map((cat) => (
              <button
                key={cat}
                className={`category-pill-btn ${activeCategory === cat ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="loading-grid">
              {[...Array(8)].map((_, i) => <div key={i} className="skeleton-card" />)}
            </div>
          ) : products.length === 0 ? (
            <div className="empty-state">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#d1d5db" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"/>
                <path d="M21 21l-4.35-4.35"/>
              </svg>
              <h3>No products found</h3>
              <p>Try adjusting your search or category filter</p>
            </div>
          ) : (
            <div className="products-grid">
              {products.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
