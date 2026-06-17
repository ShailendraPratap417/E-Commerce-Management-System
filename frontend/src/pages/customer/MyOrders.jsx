import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, ChevronDown, ChevronUp, ShoppingBag, Clock, MapPin, CreditCard, Calendar } from 'lucide-react';
import api from '../../api/axios';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import LoadingSpinner from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';

const statusConfig = {
  PENDING:    { color: '#f59e0b', bg: 'rgba(245,158,11,0.12)',  dot: '#f59e0b',  label: 'Pending'    },
  CONFIRMED:  { color: '#06b6d4', bg: 'rgba(6,182,212,0.12)',   dot: '#06b6d4',  label: 'Confirmed'  },
  PROCESSING: { color: '#3b82f6', bg: 'rgba(59,130,246,0.12)',  dot: '#3b82f6',  label: 'Processing' },
  SHIPPED:    { color: '#8b5cf6', bg: 'rgba(139,92,246,0.12)',  dot: '#8b5cf6',  label: 'Shipped'    },
  DELIVERED:  { color: '#10b981', bg: 'rgba(16,185,129,0.12)', dot: '#10b981',  label: 'Delivered'  },
  CANCELLED:  { color: '#ef4444', bg: 'rgba(239,68,68,0.12)',   dot: '#ef4444',  label: 'Cancelled'  },
};

const StatusBadge = ({ status }) => {
  const cfg = statusConfig[status] || statusConfig.PENDING;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: '6px',
      padding: '5px 12px', borderRadius: '20px',
      background: cfg.bg, color: cfg.color,
      fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em',
    }}>
      <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: cfg.dot, flexShrink: 0 }} />
      {cfg.label}
    </span>
  );
};

const OrderCard = ({ order }) => {
  const [expanded, setExpanded] = useState(false);

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const getStatusProgress = (status) => {
    const order = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED'];
    if (status === 'CANCELLED') return -1;
    return order.indexOf(status);
  };

  const progress = getStatusProgress(order.status);
  const steps = ['Placed', 'Confirmed', 'Processing', 'Shipped', 'Delivered'];

  return (
    <div
      className="glass-card"
      style={{ padding: '0', overflow: 'hidden', transition: 'border 0.2s', border: expanded ? '1px solid rgba(139,92,246,0.3)' : '1px solid var(--glass-border)' }}
    >
      {/* Order Header */}
      <div
        onClick={() => setExpanded(e => !e)}
        style={{
          padding: '20px 24px', cursor: 'pointer', display: 'flex',
          justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px',
          transition: 'background 0.2s',
        }}
        onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <div style={{
            width: '48px', height: '48px', borderRadius: 'var(--radius-sm)',
            background: 'rgba(139,92,246,0.12)', border: '1px solid rgba(139,92,246,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          }}>
            <Package size={20} color="var(--accent-purple)" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
              <span style={{ fontWeight: 800, fontSize: '0.95rem' }}>Order #{order.id}</span>
              <StatusBadge status={order.status} />
            </div>
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Calendar size={12} /> {formatDate(order.createdAt)}
              </span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                {order.items?.length || 0} item(s)
              </span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '2px' }}>Total</div>
            <div style={{
              fontSize: '1.2rem', fontWeight: 900,
              background: 'var(--accent-gradient)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            }}>
              ${Number(order.totalAmount).toFixed(2)}
            </div>
          </div>
          <div style={{ color: 'var(--text-muted)', transition: 'transform 0.2s', transform: expanded ? 'rotate(180deg)' : 'none' }}>
            <ChevronDown size={18} />
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      {order.status !== 'CANCELLED' && (
        <div style={{ padding: '0 24px 16px' }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            {steps.map((step, i) => (
              <React.Fragment key={step}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                  <div style={{
                    width: '24px', height: '24px', borderRadius: '50%',
                    background: i <= progress ? 'var(--success)' : 'rgba(255,255,255,0.08)',
                    border: i === progress ? '2px solid rgba(16,185,129,0.5)' : '2px solid transparent',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem',
                    transition: 'all 0.3s',
                    boxShadow: i === progress ? '0 0 10px rgba(16,185,129,0.4)' : 'none',
                  }}>
                    {i <= progress ? '✓' : ''}
                  </div>
                  <span style={{ fontSize: '0.65rem', color: i <= progress ? 'var(--success)' : 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                    {step}
                  </span>
                </div>
                {i < steps.length - 1 && (
                  <div style={{ flex: 1, height: '2px', background: i < progress ? 'var(--success)' : 'rgba(255,255,255,0.08)', margin: '0 4px', marginBottom: '16px', transition: 'background 0.3s' }} />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      )}

      {/* Expanded Details */}
      {expanded && (
        <div style={{ borderTop: '1px solid var(--glass-border)', animation: 'fadeIn 0.25s ease' }}>
          {/* Items */}
          <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--glass-border)' }}>
            <h4 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '14px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Items Ordered
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {order.items?.map((item, idx) => (
                <div key={idx} style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
                  <div style={{ width: '50px', height: '50px', borderRadius: '6px', overflow: 'hidden', border: '1px solid var(--glass-border)', flexShrink: 0, background: 'rgba(255,255,255,0.03)' }}>
                    {item.productImageUrl ? (
                      <img
                        src={item.productImageUrl}
                        alt={item.productName}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        onError={(e) => { e.target.style.display = 'none'; }}
                      />
                    ) : (
                      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Package size={20} color="var(--text-muted)" />
                      </div>
                    )}
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontWeight: 700, fontSize: '0.875rem' }}>{item.productName}</p>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      ${Number(item.price).toFixed(2)} × {item.quantity}
                    </p>
                  </div>
                  <span style={{ fontWeight: 800, fontSize: '0.95rem' }}>
                    ${(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Meta info */}
          <div style={{ padding: '16px 24px', display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
            {order.shippingAddress && (
              <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                <MapPin size={14} color="var(--accent-cyan)" style={{ marginTop: '2px', flexShrink: 0 }} />
                <div>
                  <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '2px' }}>SHIPPING TO</p>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{order.shippingAddress}</p>
                </div>
              </div>
            )}
            {order.paymentMethod && (
              <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                <CreditCard size={14} color="var(--accent-cyan)" style={{ marginTop: '2px', flexShrink: 0 }} />
                <div>
                  <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '2px' }}>PAYMENT</p>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    {order.paymentMethod.replace(/_/g, ' ')}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await api.get('/orders');
        // Could be array or paginated
        const data = res.data.content || res.data || [];
        setOrders(Array.isArray(data) ? data : []);
      } catch {
        toast.error('Failed to load orders');
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const filters = ['ALL', 'PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
  const filtered = filter === 'ALL' ? orders : orders.filter(o => o.status === filter);

  if (loading) return (
    <div className="app-container">
      <Sidebar />
      <div className="main-content"><Navbar title="My Orders" /><LoadingSpinner /></div>
    </div>
  );

  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-content">
        <Navbar title="My Orders" />

        {/* Stats Strip */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '12px' }}>
          {[
            { label: 'Total Orders', val: orders.length, color: 'var(--accent-purple)' },
            { label: 'Delivered', val: orders.filter(o => o.status === 'DELIVERED').length, color: 'var(--success)' },
            { label: 'In Transit', val: orders.filter(o => ['CONFIRMED','PROCESSING','SHIPPED'].includes(o.status)).length, color: 'var(--accent-cyan)' },
            { label: 'Pending', val: orders.filter(o => o.status === 'PENDING').length, color: 'var(--warning)' },
          ].map(stat => (
            <div key={stat.label} className="glass-card" style={{ padding: '16px', textAlign: 'center' }}>
              <div style={{ fontSize: '1.8rem', fontWeight: 900, color: stat.color, marginBottom: '4px' }}>{stat.val}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Filter Pills */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {filters.map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className="btn"
              style={{
                padding: '7px 16px', fontSize: '0.8rem', borderRadius: '20px',
                background: filter === f ? (statusConfig[f]?.bg || 'var(--accent-gradient)') : 'rgba(255,255,255,0.04)',
                border: filter === f ? `1px solid ${statusConfig[f]?.dot || 'var(--accent-purple)'}` : '1px solid var(--glass-border)',
                color: filter === f ? (statusConfig[f]?.color || '#fff') : 'var(--text-secondary)',
              }}
            >
              {f === 'ALL' ? 'All Orders' : f.charAt(0) + f.slice(1).toLowerCase()}
              {f !== 'ALL' && ` (${orders.filter(o => o.status === f).length})`}
            </button>
          ))}
        </div>

        {/* Orders List */}
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 20px' }}>
            <Clock size={64} color="var(--text-muted)" style={{ margin: '0 auto 16px', display: 'block' }} />
            <h3 style={{ color: 'var(--text-secondary)', marginBottom: '8px' }}>
              {filter === 'ALL' ? 'No Orders Yet' : `No ${filter.toLowerCase()} orders`}
            </h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>
              {filter === 'ALL' ? 'Start shopping to see your orders here!' : 'No orders with this status found.'}
            </p>
            <Link to="/shop" className="btn btn-primary" style={{ display: 'inline-flex', gap: '8px' }}>
              <ShoppingBag size={16} /> Shop Now
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {filtered.map(order => (
              <OrderCard key={order.id} order={order} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyOrders;
