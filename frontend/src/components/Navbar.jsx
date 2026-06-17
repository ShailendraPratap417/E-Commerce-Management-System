import React from 'react';
import { Bell, ShoppingCart, Store } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Link, useLocation } from 'react-router-dom';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const location = useLocation();

  const getPageTitle = () => {
    const path = location.pathname;
    if (path.startsWith('/admin/dashboard')) return 'Dashboard Analytics';
    if (path.startsWith('/admin/products')) return 'Inventory Management';
    if (path.startsWith('/admin/categories')) return 'Categories Schema';
    if (path.startsWith('/admin/orders')) return 'Customer Order Streams';
    if (path.startsWith('/admin/users')) return 'Access Control & Users';
    if (path.startsWith('/shop')) return 'Curated Product Marketplace';
    if (path.startsWith('/cart')) return 'Review Shopping Cart';
    if (path.startsWith('/checkout')) return 'Secure Billing Checkout';
    if (path.startsWith('/my-orders')) return 'Purchases & Order History';
    return 'E-Commerce Management';
  };

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '16px 30px',
      background: 'rgba(15, 18, 29, 0.45)',
      backdropFilter: 'blur(10px)',
      WebkitBackdropFilter: 'blur(10px)',
      borderBottom: '1px solid var(--glass-border)',
      position: 'sticky',
      top: 0,
      zIndex: 90
    }}>
      {/* Title */}
      <div>
        <h1 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#fff', letterSpacing: '-0.02em' }}>
          {getPageTitle()}
        </h1>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
          Welcome back, {user ? user.name : 'Guest'}
        </span>
      </div>

      {/* Action Icons */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
        {!isAdmin() && (
          <>
            <Link to="/shop" className="btn btn-ghost" style={{ padding: '8px', borderRadius: '50%', display: 'flex' }} title="Browse Shop">
              <Store size={20} color="var(--text-secondary)" />
            </Link>
            <Link to="/cart" className="btn btn-ghost" style={{ padding: '8px', borderRadius: '50%', display: 'flex', position: 'relative' }} title="Shopping Cart">
              <ShoppingCart size={20} color="var(--text-secondary)" />
            </Link>
          </>
        )}

        <button className="btn btn-ghost" style={{ padding: '8px', borderRadius: '50%', display: 'flex' }} title="Notifications">
          <Bell size={20} color="var(--text-secondary)" />
        </button>

        <div style={{
          width: '1px',
          height: '24px',
          background: 'var(--glass-border)'
        }}></div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            background: 'var(--accent-gradient)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '0.8rem',
            fontWeight: 800,
            color: '#fff',
            boxShadow: 'var(--accent-glow)'
          }}>
            {user ? user.name.substring(0, 2).toUpperCase() : 'GS'}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Navbar;
