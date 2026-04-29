import { useState, useEffect } from 'react';
import { api } from '../services/api';

const STATUS_LABELS = { placed: 'Placed', packed: 'Packed', out_for_delivery: 'Out for Delivery', delivered: 'Delivered' };
const STATUS_FLOW = ['placed', 'packed', 'out_for_delivery', 'delivered'];

export default function AdminPanel() {
  const [tab, setTab] = useState('dashboard');
  const [stats, setStats] = useState({ totalOrders: 0, totalRevenue: 0, totalProducts: 0, recentOrders: [] });
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState({ name: '', price: '', category: 'Fruits', image: '', description: '', unit: 'each', stock: '50' });
  const [editId, setEditId] = useState(null);
  const [msg, setMsg] = useState('');
  const [msgType, setMsgType] = useState('success');

  const refreshData = () => {
    api.getAdminStats().then((r) => setStats(r.data)).catch(() => {});
    api.getProducts().then((r) => setProducts(r.data)).catch(() => {});
    api.getOrders().then((r) => setOrders(r.data)).catch(() => {});
  };

  useEffect(() => { refreshData(); }, []);

  const showMsg = (m, type = 'success') => { setMsg(m); setMsgType(type); setTimeout(() => setMsg(''), 3000); };

  const handleSave = async (e) => {
    e.preventDefault();
    // Frontend validation
    if (!form.name.trim()) { showMsg('Product name is required', 'error'); return; }
    if (!form.price || parseFloat(form.price) <= 0) { showMsg('Valid price is required', 'error'); return; }
    if (!form.image.trim()) { showMsg('Image URL is required', 'error'); return; }

    try {
      const payload = { ...form, price: parseFloat(form.price), stock: parseInt(form.stock) || 50 };
      if (editId) {
        await api.updateProduct(editId, payload);
        showMsg('✅ Product updated successfully!');
      } else {
        await api.createProduct(payload);
        showMsg('✅ Product added successfully!');
      }
      setForm({ name: '', price: '', category: 'Fruits', image: '', description: '', unit: 'each', stock: '50' });
      setEditId(null);
      refreshData();
    } catch (err) { showMsg('❌ ' + err.message, 'error'); }
  };

  const handleEdit = (p) => {
    setEditId(p.id);
    setForm({ name: p.name, price: String(p.price), category: p.category, image: p.image, description: p.description || '', unit: p.unit || 'each', stock: String(p.stock ?? 50) });
    setTab('products');
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return;
    await api.deleteProduct(id);
    refreshData();
    showMsg('🗑️ Product deleted!');
  };

  const handleStatus = async (orderId, status) => {
    await api.updateOrderStatus(orderId, status);
    refreshData();
    showMsg(`📦 Order status → ${STATUS_LABELS[status]}`);
  };

  return (
    <div className="admin-page">
      <div className="admin-header">
        <h1>🔧 Admin Panel</h1>
        <span className="admin-badge">Admin Access</span>
      </div>
      {msg && <div className={`admin-msg ${msgType === 'error' ? 'admin-msg-error' : ''}`}>{msg}</div>}
      <div className="admin-tabs">
        {['dashboard', 'products', 'orders'].map((t) => (
          <button key={t} className={`admin-tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
            {t === 'dashboard' ? '📊' : t === 'products' ? '📦' : '🛒'} {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {/* ===== DASHBOARD TAB ===== */}
      {tab === 'dashboard' && (
        <div className="admin-dashboard">
          <div className="stats-grid">
            <div className="stat-card stat-products">
              <span className="stat-icon">📦</span>
              <h3>{stats.totalProducts}</h3>
              <p>Total Products</p>
            </div>
            <div className="stat-card stat-orders">
              <span className="stat-icon">🛒</span>
              <h3>{stats.totalOrders}</h3>
              <p>Total Orders</p>
            </div>
            <div className="stat-card stat-revenue">
              <span className="stat-icon">💰</span>
              <h3>₹{stats.totalRevenue.toFixed(0)}</h3>
              <p>Total Revenue</p>
            </div>
          </div>

          {/* Recent Orders */}
          <div className="admin-recent-orders">
            <h3>📋 Recent Orders</h3>
            {stats.recentOrders && stats.recentOrders.length > 0 ? (
              <div className="recent-orders-list">
                {stats.recentOrders.map((o) => (
                  <div key={o.id} className="recent-order-card">
                    <div className="recent-order-left">
                      <span className="recent-order-id">#{o.id.slice(0, 8)}</span>
                      <span className="recent-order-customer">{o.userName || o.customerName}</span>
                    </div>
                    <div className="recent-order-right">
                      <span className="recent-order-amount">₹{o.total?.toFixed(0) || o.totalAmount?.toFixed(0)}</span>
                      <span className={`status-pill status-${o.status}`}>{STATUS_LABELS[o.status]}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="no-data-text">No orders yet. Orders will appear here once placed.</p>
            )}
          </div>

          {/* Low Stock Alert */}
          {products.filter(p => p.stock !== undefined && p.stock <= 5).length > 0 && (
            <div className="admin-low-stock">
              <h3>⚠️ Low Stock Alerts</h3>
              <div className="low-stock-list">
                {products.filter(p => p.stock !== undefined && p.stock <= 5).map(p => (
                  <div key={p.id} className="low-stock-item">
                    <img src={p.image} alt="" className="admin-thumb" />
                    <span className="low-stock-name">{p.name}</span>
                    <span className={`stock-badge ${p.stock === 0 ? 'stock-out' : 'stock-low'}`}>
                      {p.stock === 0 ? 'Out of Stock' : `${p.stock} left`}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===== PRODUCTS TAB ===== */}
      {tab === 'products' && (
        <div className="admin-products">
          <form className="admin-form" onSubmit={handleSave}>
            <h3>{editId ? '✏️ Edit Product' : '➕ Add New Product'}</h3>
            <div className="admin-form-grid">
              <input placeholder="Product Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              <input placeholder="Price (₹) *" type="number" step="0.01" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {['Fruits', 'Vegetables', 'Dairy', 'Bakery', 'Beverages', 'Snacks'].map((c) => <option key={c}>{c}</option>)}
              </select>
              <input placeholder="Image URL *" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} required />
              <input placeholder="Unit (e.g. per lb)" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} />
              <input placeholder="Stock Quantity" type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
              <input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="admin-form-full" />
            </div>
            <div className="admin-form-actions">
              <button type="submit" className="admin-save-btn">{editId ? '💾 Update Product' : '➕ Add Product'}</button>
              {editId && <button type="button" className="admin-cancel-btn" onClick={() => { setEditId(null); setForm({ name: '', price: '', category: 'Fruits', image: '', description: '', unit: 'each', stock: '50' }); }}>Cancel</button>}
            </div>
          </form>
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr><th>Image</th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td><img src={p.image} alt="" className="admin-thumb" /></td>
                    <td><strong>{p.name}</strong></td>
                    <td><span className="category-pill">{p.category}</span></td>
                    <td className="price-cell">₹{p.price}</td>
                    <td>
                      <span className={`stock-badge ${p.stock === 0 ? 'stock-out' : p.stock <= 5 ? 'stock-low' : 'stock-ok'}`}>
                        {p.stock === 0 ? 'Out of Stock' : p.stock <= 5 ? `⚠️ ${p.stock}` : p.stock}
                      </span>
                    </td>
                    <td>
                      <button className="admin-edit-btn" onClick={() => handleEdit(p)} title="Edit">✏️</button>
                      <button className="admin-delete-btn" onClick={() => handleDelete(p.id)} title="Delete">🗑️</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ===== ORDERS TAB ===== */}
      {tab === 'orders' && (
        <div className="admin-orders">
          {orders.length === 0 ? (
            <div className="no-data-state">
              <span className="no-data-icon">📦</span>
              <h3>No orders yet</h3>
              <p>Orders will appear here once customers start placing them.</p>
            </div>
          ) : (
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr><th>Order ID</th><th>Customer</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td className="mono">#{o.id.slice(0, 8)}</td>
                      <td>
                        <div className="order-customer-cell">
                          <strong>{o.userName || o.customerName}</strong>
                          {o.address && <span className="order-address-preview">📍 {o.address.slice(0, 30)}{o.address.length > 30 ? '...' : ''}</span>}
                        </div>
                      </td>
                      <td>{o.itemCount} items</td>
                      <td className="price-cell">₹{o.total.toFixed(0)}</td>
                      <td><span className={`payment-pill payment-${o.paymentStatus}`}>{o.paymentStatus === 'completed' ? '✅ Paid' : '⏳ Pending'}</span></td>
                      <td><span className={`status-pill status-${o.status}`}>{STATUS_LABELS[o.status]}</span></td>
                      <td>
                        <select value={o.status} onChange={(e) => handleStatus(o.id, e.target.value)} className="status-select">
                          {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
