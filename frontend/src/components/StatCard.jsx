import React from 'react';

const StatCard = ({ title, value, icon: Icon, trend, trendUp }) => {
  return (
    <div className="glass-card glass-card-hover animate-fade-in" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '15px' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          {title}
        </span>
        <span style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-primary)' }}>
          {value}
        </span>
        {trend && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', fontWeight: 700, color: trendUp ? 'var(--success)' : 'var(--danger)' }}>
            <span>{trendUp ? '↑' : '↓'} {trend}</span>
            <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>vs last month</span>
          </div>
        )}
      </div>
      <div style={{
        background: 'rgba(255, 255, 255, 0.03)',
        border: '1px solid var(--glass-border)',
        borderRadius: 'var(--radius-sm)',
        padding: '12px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        {Icon && <Icon size={26} style={{ stroke: 'url(#gradient)', color: 'var(--accent-purple)' }} />}
      </div>
    </div>
  );
};

export default StatCard;
