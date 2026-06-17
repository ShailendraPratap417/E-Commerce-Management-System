import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Trash2, Plus, Minus, ArrowRight, ShoppingBag, Tag } from 'lucide-react';
import api from '../../api/axios';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import LoadingSpinner from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';

const Cart = () => {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const navigate = useNavigate();

  const fetchCart = useCallback(async () => {
    try {
      const res = await api.get('/cart');
      setCart(res.data);
    } catch {
      toast.error('Failed to load cart');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchCart(); }, [fetchCart]);

  const updateQuantity = async (productId, newQty) => {
    if (newQty < 1) return;
    setUpdatingId(productId);
    // Optimistic update
    setCart(prev => ({
      ...prev,
      items: prev.items.map(item =>
        item.productId === productId ? { ...item, quantity: newQty } : item
      ),
    }));
    try {
      await api.put(`/cart/items/${productId}`, { quantity: newQty });
    } catch (err) {
      toast.error('Failed to update quantity');
      fetchCart(); // Revert
    } finally {
      setUpdatingId(null);
    }
  };

  const removeItem = async (productId, productName) => {
    setUpdatingId(productId);
    setCart(prev => ({
      ...prev,
      items: prev.items.filter(item => item.productId !== productId),
    }));
    try {
      await api.delete(`/cart/items/${productId}`);
      toast.success(`${productName} removed from cart`);
    } catch {
      toast.error('Failed to remove item');
      fetchCart();
    } finally {
      setUpdatingId(null);
    }
  };

  const clearCart = async () => {
    if (!window.confirm('Clear all items from cart?')) return;
    try {
      await api.delete('/cart');
      setCart(prev => ({ ...prev, items: [] }));
      toast.success('Cart cleared');
    } catch {
      toast.error('Failed to clear cart');
    }
  };

  const subtotal = cart?.items?.reduce((sum, item) => sum + (item.price * item.quantity), 0) || 0;
  const shipping = subtotal > 0 && subtotal < 50 ? 9.99 : 0;
  const total = subtotal + shipping;

  if (loading) return (
    <div className="app-container">
      <Sidebar />
      <div className="main-content"><Navbar title="My Cart" /><LoadingSpinner /></div>
    </div>
  );

  const items = cart?.items || [];

  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-content">
        <Navbar title="Shopping Cart" />

        {items.length === 0 ? (
          /* Empty Cart */
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: '20px' }}>
            <div style={{
              width: '100px', height: '100px',
              background: 'rgba(139,92,246,0.1)',
              borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: '2px solid rgba(139,92,246,0.2)',
            }}>
              <ShoppingCart size={40} color="var(--accent-purple)" />
            </div>
            <div style={{ textAlign: 'center' }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '8px' }}>Your cart is empty</h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
                Add some amazing products to get started!
              </p>
              <Link to="/shop" className="btn btn-primary" style={{ display: 'inline-flex', gap: '8px', padding: '14px 28px' }}>
                <ShoppingBag size={16} />
                Continue Shopping
              </Link>
            </div>
          </div>
        ) : (
          /* Cart with items */
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '24px', alignItems: 'start' }}>
            {/* Cart Items */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {/* Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                  {items.length} Item{items.length !== 1 ? 's' : ''} in Cart
                </h2>
                <button
                  onClick={clearCart}
                  className="btn btn-ghost"
                  style={{ fontSize: '0.8rem', color: 'var(--danger)', padding: '6px 12px', display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  <Trash2 size={14} /> Clear Cart
                </button>
              </div>

              {items.map(item => (
                <div
                  key={item.productId}
                  className="glass-card"
                  style={{
                    padding: '16px',
                    display: 'flex',
                    gap: '16px',
                    alignItems: 'center',
                    opacity: updatingId === item.productId ? 0.6 : 1,
                    transition: 'opacity 0.2s, transform 0.2s',
                    animation: 'fadeIn 0.3s ease',
                  }}
                >
                  {/* Product Image */}
                  <div style={{ flexShrink: 0, width: '80px', height: '80px', borderRadius: 'var(--radius-sm)', overflow: 'hidden', border: '1px solid var(--glass-border)' }}>
                    <img
                      src={item.imageUrl || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200&h=200&fit=crop'}
                      alt={item.productName}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200&h=200&fit=crop'; }}
                    />
                  </div>

                  {/* Product Info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <Link
                      to={`/shop/product/${item.productId}`}
                      style={{ color: 'var(--text-primary)', fontWeight: 700, fontSize: '0.95rem', display: 'block', marginBottom: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                    >
                      {item.productName}
                    </Link>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                      <Tag size={12} color="var(--accent-cyan)" />
                      <span style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)' }}>{item.categoryName || 'Product'}</span>
                    </div>
                    <span style={{
                      fontSize: '1.1rem', fontWeight: 800,
                      background: 'var(--accent-gradient)',
                      WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                    }}>
                      ${Number(item.price).toFixed(2)}
                    </span>
                  </div>

                  {/* Quantity */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
                    <button
                      onClick={() => item.quantity > 1 ? updateQuantity(item.productId, item.quantity - 1) : removeItem(item.productId, item.productName)}
                      disabled={updatingId === item.productId}
                      style={{ padding: '8px 12px', background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-primary)', display: 'flex', alignItems: 'center' }}
                    >
                      <Minus size={12} />
                    </button>
                    <span style={{ padding: '8px 14px', fontWeight: 700, minWidth: '36px', textAlign: 'center', borderLeft: '1px solid var(--glass-border)', borderRight: '1px solid var(--glass-border)', fontSize: '0.9rem' }}>
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                      disabled={updatingId === item.productId}
                      style={{ padding: '8px 12px', background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-primary)', display: 'flex', alignItems: 'center' }}
                    >
                      <Plus size={12} />
                    </button>
                  </div>

                  {/* Line Total */}
                  <div style={{ textAlign: 'right', minWidth: '80px' }}>
                    <p style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                      ${(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>

                  {/* Remove */}
                  <button
                    onClick={() => removeItem(item.productId, item.productName)}
                    disabled={updatingId === item.productId}
                    style={{ padding: '8px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', color: '#ef4444', display: 'flex', alignItems: 'center', transition: 'background 0.2s' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.2)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'rgba(239,68,68,0.1)'}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}

              <Link to="/shop" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.875rem', marginTop: '8px', color: 'var(--accent-cyan)' }}>
                <ShoppingBag size={14} />
                Continue Shopping
              </Link>
            </div>

            {/* Order Summary Sidebar */}
            <div style={{ position: 'sticky', top: '20px' }}>
              <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 800, borderBottom: '1px solid var(--glass-border)', paddingBottom: '16px' }}>
                  Order Summary
                </h2>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Subtotal ({items.length} items)</span>
                    <span style={{ fontWeight: 700 }}>${subtotal.toFixed(2)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Shipping</span>
                    <span style={{ fontWeight: 700, color: shipping === 0 ? 'var(--success)' : 'var(--text-primary)' }}>
                      {shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}
                    </span>
                  </div>
                  {subtotal < 50 && subtotal > 0 && (
                    <div style={{ padding: '10px 14px', background: 'rgba(6,182,212,0.08)', border: '1px solid rgba(6,182,212,0.2)', borderRadius: 'var(--radius-sm)', fontSize: '0.8rem', color: 'var(--info)' }}>
                      🚚 Add ${(50 - subtotal).toFixed(2)} more for free shipping!
                    </div>
                  )}
                  <div style={{ height: '1px', background: 'var(--glass-border)' }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 800, fontSize: '1.05rem' }}>Total</span>
                    <span style={{
                      fontSize: '1.5rem', fontWeight: 900,
                      background: 'var(--accent-gradient)',
                      WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                    }}>
                      ${total.toFixed(2)}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => navigate('/checkout')}
                  className="btn btn-primary"
                  style={{ width: '100%', padding: '16px', fontSize: '1rem', gap: '10px' }}
                >
                  Proceed to Checkout <ArrowRight size={16} />
                </button>

                {/* Trust indicators */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingTop: '8px', borderTop: '1px solid var(--glass-border)' }}>
                  {['🔒 Secure checkout', '↩️ Easy returns', '🚀 Fast delivery'].map(txt => (
                    <span key={txt} style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>{txt}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
