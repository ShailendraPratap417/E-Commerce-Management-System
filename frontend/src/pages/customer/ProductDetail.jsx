import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ShoppingCart, ArrowLeft, Package, Tag, Minus, Plus, Zap, Star, ChevronRight } from 'lucide-react';
import api from '../../api/axios';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import LoadingSpinner from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      setImageLoaded(false);
      try {
        const res = await api.get(`/products/${id}`);
        setProduct(res.data);
        // Fetch related products from same category
        if (res.data.categoryId) {
          const relRes = await api.get('/products', { params: { category: res.data.categoryId, size: 5 } });
          const all = relRes.data.content || relRes.data || [];
          setRelated(all.filter(p => p.id !== res.data.id).slice(0, 4));
        }
      } catch {
        toast.error('Failed to load product');
        navigate('/shop');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id, navigate]);

  const handleAddToCart = async () => {
    setAddingToCart(true);
    try {
      await api.post('/cart/items', { productId: product.id, quantity });
      toast.success(`${quantity} × ${product.name} added to cart!`, { icon: '🛒' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add to cart');
    } finally {
      setAddingToCart(false);
    }
  };

  const handleBuyNow = async () => {
    await handleAddToCart();
    navigate('/cart');
  };

  if (loading) return (
    <div className="app-container">
      <Sidebar />
      <div className="main-content"><Navbar title="Product" /><LoadingSpinner /></div>
    </div>
  );

  if (!product) return null;

  const isOutOfStock = product.stockQuantity === 0;
  const maxQty = Math.min(product.stockQuantity, 10);

  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-content">
        <Navbar title="Product Detail" />

        {/* Breadcrumb */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
          <Link to="/shop" style={{ color: 'var(--accent-cyan)', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <ArrowLeft size={14} /> Shop
          </Link>
          <ChevronRight size={12} />
          <span style={{ color: 'var(--text-secondary)' }}>{product.categoryName}</span>
          <ChevronRight size={12} />
          <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{product.name}</span>
        </div>

        {/* Main Product Section */}
        <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0, '@media(max-width:768px)': { gridTemplateColumns: '1fr' } }}>
            {/* Image Section */}
            <div style={{ position: 'relative', minHeight: '400px', background: 'rgba(0,0,0,0.3)', overflow: 'hidden' }}>
              {!imageLoaded && (
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <div style={{ width: '40px', height: '40px', border: '3px solid rgba(139,92,246,0.2)', borderTop: '3px solid var(--accent-purple)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                </div>
              )}
              <img
                src={product.imageUrl || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&h=500&fit=crop'}
                alt={product.name}
                style={{
                  width: '100%', height: '100%', objectFit: 'cover',
                  minHeight: '400px', opacity: imageLoaded ? 1 : 0, transition: 'opacity 0.4s ease',
                }}
                onLoad={() => setImageLoaded(true)}
                onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&h=500&fit=crop'; setImageLoaded(true); }}
              />
              {isOutOfStock && (
                <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ color: '#ef4444', fontWeight: 900, fontSize: '1.5rem', letterSpacing: '0.05em' }}>OUT OF STOCK</span>
                </div>
              )}
            </div>

            {/* Details Section */}
            <div style={{ padding: '40px', display: 'flex', flexDirection: 'column', gap: '20px', justifyContent: 'center' }}>
              {/* Category badge */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Tag size={14} color="var(--accent-cyan)" />
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--accent-cyan)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  {product.categoryName}
                </span>
              </div>

              {/* Name */}
              <h1 style={{ fontSize: 'clamp(1.4rem, 3vw, 2rem)', fontWeight: 900, lineHeight: 1.2, color: 'var(--text-primary)' }}>
                {product.name}
              </h1>

              {/* Price */}
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px' }}>
                <span style={{
                  fontSize: '2.5rem', fontWeight: 900,
                  background: 'var(--accent-gradient)',
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                }}>
                  ${Number(product.price).toFixed(2)}
                </span>
              </div>

              {/* Description */}
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, fontSize: '0.95rem' }}>
                {product.description}
              </p>

              {/* Stock Status */}
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: '8px',
                padding: '8px 16px', borderRadius: '20px', alignSelf: 'flex-start',
                background: isOutOfStock
                  ? 'rgba(239,68,68,0.1)'
                  : product.stockQuantity < 10
                    ? 'rgba(245,158,11,0.1)'
                    : 'rgba(16,185,129,0.1)',
                border: `1px solid ${isOutOfStock ? 'rgba(239,68,68,0.3)' : product.stockQuantity < 10 ? 'rgba(245,158,11,0.3)' : 'rgba(16,185,129,0.3)'}`,
              }}>
                <Package size={14} color={isOutOfStock ? '#ef4444' : product.stockQuantity < 10 ? '#f59e0b' : '#10b981'} />
                <span style={{
                  fontSize: '0.85rem', fontWeight: 700,
                  color: isOutOfStock ? '#ef4444' : product.stockQuantity < 10 ? '#f59e0b' : '#10b981',
                }}>
                  {isOutOfStock ? 'Out of Stock' : `${product.stockQuantity} In Stock`}
                </span>
              </div>

              {/* Quantity Selector */}
              {!isOutOfStock && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Quantity:</span>
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: '0',
                    border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-sm)',
                    overflow: 'hidden', background: 'rgba(255,255,255,0.03)',
                  }}>
                    <button
                      onClick={() => setQuantity(q => Math.max(1, q - 1))}
                      style={{ padding: '10px 16px', background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-primary)', transition: 'background 0.2s' }}
                      onMouseEnter={e => e.target.style.background = 'rgba(255,255,255,0.08)'}
                      onMouseLeave={e => e.target.style.background = 'transparent'}
                    >
                      <Minus size={14} />
                    </button>
                    <span style={{ padding: '10px 20px', fontWeight: 700, minWidth: '40px', textAlign: 'center', borderLeft: '1px solid var(--glass-border)', borderRight: '1px solid var(--glass-border)' }}>
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity(q => Math.min(maxQty, q + 1))}
                      style={{ padding: '10px 16px', background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-primary)', transition: 'background 0.2s' }}
                      onMouseEnter={e => e.target.style.background = 'rgba(255,255,255,0.08)'}
                      onMouseLeave={e => e.target.style.background = 'transparent'}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Max: {maxQty}</span>
                </div>
              )}

              {/* CTA Buttons */}
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <button
                  onClick={handleAddToCart}
                  disabled={isOutOfStock || addingToCart}
                  className="btn btn-secondary"
                  style={{ flex: 1, minWidth: '140px', padding: '14px' }}
                >
                  <ShoppingCart size={16} />
                  {addingToCart ? 'Adding...' : 'Add to Cart'}
                </button>
                <button
                  onClick={handleBuyNow}
                  disabled={isOutOfStock || addingToCart}
                  className="btn btn-primary"
                  style={{ flex: 1, minWidth: '140px', padding: '14px' }}
                >
                  <Zap size={16} />
                  Buy Now
                </button>
              </div>

              {/* Total */}
              {!isOutOfStock && (
                <div style={{ padding: '16px', background: 'rgba(139,92,246,0.05)', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(139,92,246,0.15)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Total ({quantity} item{quantity > 1 ? 's' : ''})</span>
                    <span style={{
                      fontSize: '1.3rem', fontWeight: 900,
                      background: 'var(--accent-gradient)',
                      WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                    }}>
                      ${(Number(product.price) * quantity).toFixed(2)}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Related Products</h2>
              <Link to="/shop" style={{ fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                View All <ChevronRight size={14} />
              </Link>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px' }}>
              {related.map(p => (
                <Link key={p.id} to={`/shop/product/${p.id}`} style={{ textDecoration: 'none' }}>
                  <div className="glass-card glass-card-hover" style={{ padding: 0, overflow: 'hidden' }}>
                    <img
                      src={p.imageUrl || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&h=200&fit=crop'}
                      alt={p.name}
                      style={{ width: '100%', height: '140px', objectFit: 'cover' }}
                      onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&h=200&fit=crop'; }}
                    />
                    <div style={{ padding: '12px' }}>
                      <p style={{ fontWeight: 700, fontSize: '0.875rem', marginBottom: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</p>
                      <span style={{ fontSize: '0.95rem', fontWeight: 800, background: 'var(--accent-gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                        ${Number(p.price).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDetail;
