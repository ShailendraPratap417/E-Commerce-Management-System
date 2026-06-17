import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ShoppingCart, Filter, Star, Zap, ChevronRight, Package } from 'lucide-react';
import api from '../../api/axios';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import toast from 'react-hot-toast';

const SkeletonCard = () => (
  <div className="glass-card" style={{ padding: 0, overflow: 'hidden', animation: 'pulse 1.5s ease-in-out infinite' }}>
    <div style={{ height: '200px', background: 'rgba(255,255,255,0.04)' }} />
    <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
      <div style={{ height: '14px', background: 'rgba(255,255,255,0.05)', borderRadius: '6px', width: '60%' }} />
      <div style={{ height: '18px', background: 'rgba(255,255,255,0.05)', borderRadius: '6px' }} />
      <div style={{ height: '14px', background: 'rgba(255,255,255,0.05)', borderRadius: '6px', width: '40%' }} />
      <div style={{ height: '40px', background: 'rgba(255,255,255,0.04)', borderRadius: '8px', marginTop: '8px' }} />
    </div>
  </div>
);

const ProductCard = ({ product, onAddToCart }) => {
  const [adding, setAdding] = useState(false);
  const [hovered, setHovered] = useState(false);

  const handleAdd = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setAdding(true);
    await onAddToCart(product.id);
    setAdding(false);
  };

  const isLowStock = product.stockQuantity > 0 && product.stockQuantity < 10;
  const isOutOfStock = product.stockQuantity === 0;

  return (
    <Link to={`/shop/product/${product.id}`} style={{ textDecoration: 'none' }}>
      <div
        className="glass-card"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          padding: 0,
          overflow: 'hidden',
          cursor: 'pointer',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          transform: hovered ? 'translateY(-8px) scale(1.01)' : 'translateY(0) scale(1)',
          boxShadow: hovered
            ? '0 20px 40px rgba(0,0,0,0.4), 0 0 20px rgba(139, 92, 246, 0.2)'
            : 'var(--shadow-lg)',
          border: hovered ? '1px solid rgba(139,92,246,0.4)' : '1px solid var(--glass-border)',
        }}
      >
        {/* Image */}
        <div style={{ position: 'relative', height: '200px', overflow: 'hidden' }}>
          <img
            src={product.imageUrl || `https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=300&fit=crop`}
            alt={product.name}
            style={{
              width: '100%', height: '100%', objectFit: 'cover',
              transition: 'transform 0.5s ease',
              transform: hovered ? 'scale(1.08)' : 'scale(1)',
            }}
            onError={(e) => { e.target.src = `https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=300&fit=crop`; }}
          />
          {/* Stock Badge overlay */}
          {isOutOfStock && (
            <div style={{
              position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.65)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <span style={{ color: '#ef4444', fontWeight: 800, fontSize: '1.1rem', letterSpacing: '0.05em' }}>OUT OF STOCK</span>
            </div>
          )}
          {isLowStock && !isOutOfStock && (
            <div style={{
              position: 'absolute', top: '10px', right: '10px',
              background: 'rgba(245, 158, 11, 0.9)', color: '#fff',
              padding: '3px 10px', borderRadius: '20px', fontSize: '0.7rem', fontWeight: 700,
            }}>
              LOW STOCK
            </div>
          )}
          {/* Category pill */}
          <div style={{
            position: 'absolute', top: '10px', left: '10px',
            background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)',
            color: 'var(--accent-cyan)', padding: '3px 10px',
            borderRadius: '20px', fontSize: '0.7rem', fontWeight: 700,
          }}>
            {product.categoryName || 'General'}
          </div>
        </div>

        {/* Details */}
        <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <h3 style={{
            fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)',
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>
            {product.name}
          </h3>
          <p style={{
            fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.4,
            overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
          }}>
            {product.description}
          </p>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '4px' }}>
            <span style={{
              fontSize: '1.25rem', fontWeight: 800,
              background: 'var(--accent-gradient)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            }}>
              ${Number(product.price).toFixed(2)}
            </span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {product.stockQuantity} in stock
            </span>
          </div>

          <button
            onClick={handleAdd}
            disabled={isOutOfStock || adding}
            className="btn btn-primary"
            style={{ width: '100%', padding: '10px', fontSize: '0.875rem', marginTop: '4px' }}
          >
            {adding ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <div style={{ width: '14px', height: '14px', border: '2px solid rgba(255,255,255,0.3)', borderTop: '2px solid #fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                Adding...
              </span>
            ) : (
              <><ShoppingCart size={15} /> Add to Cart</>
            )}
          </button>
        </div>
      </div>
    </Link>
  );
};

const Shop = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [cartCount, setCartCount] = useState(0);
  const navigate = useNavigate();

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (selectedCategory) params.category = selectedCategory;
      if (search) params.search = search;
      const res = await api.get('/products', { params });
      setProducts(res.data.content || res.data || []);
    } catch {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, search]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get('/categories');
        setCategories(res.data || []);
      } catch { /* silently fail */ }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    const timer = setTimeout(fetchProducts, 300);
    return () => clearTimeout(timer);
  }, [fetchProducts]);

  useEffect(() => {
    const fetchCart = async () => {
      try {
        const res = await api.get('/cart');
        setCartCount(res.data?.items?.length || 0);
      } catch { /* silently fail */ }
    };
    fetchCart();
  }, []);

  const handleAddToCart = async (productId) => {
    try {
      await api.post('/cart/items', { productId, quantity: 1 });
      setCartCount(prev => prev + 1);
      toast.success('Added to cart!', { icon: '🛒' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add to cart');
    }
  };

  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-content" style={{ paddingTop: '0' }}>
        <Navbar title="Shop" />

        {/* Hero Banner */}
        <div style={{
          borderRadius: 'var(--radius-lg)', overflow: 'hidden', position: 'relative',
          background: 'linear-gradient(135deg, #1a0533 0%, #0d1b3e 50%, #030811 100%)',
          padding: '60px 40px', marginBottom: '8px',
          border: '1px solid rgba(139,92,246,0.2)',
        }}>
          {/* Animated orbs */}
          <div style={{ position: 'absolute', top: '-40px', right: '10%', width: '300px', height: '300px', background: 'radial-gradient(circle, rgba(139,92,246,0.2) 0%, transparent 70%)', borderRadius: '50%' }} />
          <div style={{ position: 'absolute', bottom: '-60px', right: '30%', width: '200px', height: '200px', background: 'radial-gradient(circle, rgba(59,130,246,0.15) 0%, transparent 70%)', borderRadius: '50%' }} />
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <Zap size={16} color="var(--warning)" />
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--warning)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                Premium Collection
              </span>
            </div>
            <h1 style={{
              fontSize: 'clamp(1.8rem, 4vw, 3rem)', fontWeight: 900, lineHeight: 1.1,
              background: 'linear-gradient(135deg, #fff 40%, rgba(139,92,246,0.8) 100%)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              marginBottom: '12px',
            }}>
              Discover Amazing<br />Products
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginBottom: '24px', maxWidth: '400px' }}>
              Shop from our curated selection of premium products across multiple categories.
            </p>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <button
                className="btn btn-primary"
                onClick={() => navigate('/cart')}
                style={{ gap: '8px' }}
              >
                <ShoppingCart size={16} />
                View Cart {cartCount > 0 && `(${cartCount})`}
              </button>
              <button className="btn btn-secondary" onClick={() => navigate('/my-orders')}>
                My Orders <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="glass-card" style={{ padding: '20px', display: 'flex', gap: '14px', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '200px', position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="form-input"
              style={{ width: '100%', paddingLeft: '42px' }}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Filter size={14} color="var(--text-muted)" />
            <select
              value={selectedCategory}
              onChange={e => setSelectedCategory(e.target.value)}
              className="form-select"
              style={{ minWidth: '160px' }}
            >
              <option value="">All Categories</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Category Pills */}
        {categories.length > 0 && (
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button
              onClick={() => setSelectedCategory('')}
              className="btn"
              style={{
                padding: '8px 18px', fontSize: '0.85rem', borderRadius: '20px',
                background: !selectedCategory ? 'var(--accent-gradient)' : 'rgba(255,255,255,0.05)',
                border: !selectedCategory ? 'none' : '1px solid var(--glass-border)',
                boxShadow: !selectedCategory ? 'var(--accent-glow)' : 'none',
              }}
            >
              All
            </button>
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className="btn"
                style={{
                  padding: '8px 18px', fontSize: '0.85rem', borderRadius: '20px',
                  background: selectedCategory == cat.id ? 'var(--accent-gradient)' : 'rgba(255,255,255,0.05)',
                  border: selectedCategory == cat.id ? 'none' : '1px solid var(--glass-border)',
                  boxShadow: selectedCategory == cat.id ? 'var(--accent-glow)' : 'none',
                }}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}

        {/* Results count */}
        {!loading && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Package size={15} color="var(--text-muted)" />
            <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
              {products.length} product{products.length !== 1 ? 's' : ''} found
            </span>
          </div>
        )}

        {/* Products Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
          gap: '20px',
        }}>
          {loading
            ? Array(8).fill(0).map((_, i) => <SkeletonCard key={i} />)
            : products.length === 0
              ? (
                <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '80px 20px' }}>
                  <Package size={64} color="var(--text-muted)" style={{ margin: '0 auto 16px' }} />
                  <h3 style={{ color: 'var(--text-secondary)', marginBottom: '8px' }}>No Products Found</h3>
                  <p style={{ color: 'var(--text-muted)' }}>Try adjusting your search or filter</p>
                  <button className="btn btn-secondary" onClick={() => { setSearch(''); setSelectedCategory(''); }} style={{ marginTop: '16px' }}>
                    Clear Filters
                  </button>
                </div>
              )
              : products.map(product => (
                <ProductCard key={product.id} product={product} onAddToCart={handleAddToCart} />
              ))
          }
        </div>
      </div>
    </div>
  );
};

export default Shop;
