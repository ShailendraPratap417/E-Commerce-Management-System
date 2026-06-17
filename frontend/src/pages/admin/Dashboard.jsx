import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import StatCard from '../../components/StatCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import { toast } from 'react-hot-toast';
import { 
  DollarSign, 
  ShoppingBag, 
  ShoppingCart, 
  Users, 
  TrendingUp, 
  Calendar 
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await api.get('/dashboard/stats');
      setStats(response.data);
    } catch (error) {
      toast.error('Failed to load dashboard statistics', { id: 'dash-err' });
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!stats) return <div style={{ padding: '40px', textAlign: 'center' }}>No data available.</div>;

  // Formatting revenue
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(val);
  };

  // Color mapping for order status bar chart
  const COLORS = {
    PENDING: '#f59e0b',
    CONFIRMED: '#06b6d4',
    PROCESSING: '#3b82f6',
    SHIPPED: '#8b5cf6',
    DELIVERED: '#10b981',
    CANCELLED: '#ef4444',
  };

  // Map order status counts to recharts array
  const barChartData = Object.entries(stats.orderStatusCounts || {}).map(([key, value]) => ({
    status: key,
    count: value,
  }));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }} className="animate-fade-in">
      
      {/* KPI Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
        <StatCard 
          title="Total Net Revenue" 
          value={formatCurrency(stats.totalRevenue || 0)} 
          icon={DollarSign} 
          trend="12.5%" 
          trendUp={true} 
        />
        <StatCard 
          title="Product Catalog" 
          value={stats.totalProducts || 0} 
          icon={ShoppingBag} 
          trend="4.2%" 
          trendUp={true} 
        />
        <StatCard 
          title="Total Orders Placed" 
          value={stats.totalOrders || 0} 
          icon={ShoppingCart} 
          trend="8.1%" 
          trendUp={true} 
        />
        <StatCard 
          title="Active Customers" 
          value={stats.totalUsers || 0} 
          icon={Users} 
          trend="2.0%" 
          trendUp={true} 
        />
      </div>

      {/* Charts Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '20px' }}>
        
        {/* Sales Trend (AreaChart) */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '15px', minHeight: '380px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Sales Revenue Trend</h3>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Delivered orders revenue history</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', background: 'rgba(255,255,255,0.03)', padding: '6px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--glass-border)' }}>
              <Calendar size={14} color="var(--text-secondary)" />
              <span>Last 6 Months</span>
            </div>
          </div>
          
          <div style={{ width: '100%', height: '300px', flexGrow: 1 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.monthlyRevenue || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--accent-purple)" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="var(--accent-blue)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.03)" vertical={false} />
                <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ background: 'var(--bg-secondary)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-sm)', color: '#fff' }}
                  itemStyle={{ color: 'var(--accent-cyan)' }}
                />
                <Area type="monotone" dataKey="revenue" name="Sales ($)" stroke="var(--accent-purple)" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Order Status Distribution (BarChart) */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Orders Distribution</h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Current state breakdown of all orders</span>
          </div>

          <div style={{ width: '100%', height: '300px', flexGrow: 1 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.03)" vertical={false} />
                <XAxis dataKey="status" stroke="var(--text-muted)" fontSize={10} tickLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ background: 'var(--bg-secondary)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-sm)', color: '#fff' }}
                />
                <Bar dataKey="count" name="Orders">
                  {barChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[entry.status] || 'var(--accent-blue)'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Lists Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: '20px' }}>
        
        {/* Recent Orders */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '15px', overflow: 'hidden' }}>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Recent Order History</h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Last 5 orders placed by customers</span>
          </div>

          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentOrders && stats.recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td style={{ fontWeight: 700, color: 'var(--accent-cyan)' }}>#{order.id}</td>
                    <td>{order.user?.name}</td>
                    <td style={{ fontWeight: 700 }}>{formatCurrency(order.totalAmount)}</td>
                    <td>
                      <span className={`badge badge-${order.status?.toLowerCase()}`}>
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top Sold Products */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Top Sold Products</h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Best sellers ranked by sold volume</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {stats.topProducts && stats.topProducts.map((prod, index) => (
              <div key={prod.productId} style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '10px 12px',
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid var(--glass-border)',
                borderRadius: 'var(--radius-sm)',
                gap: '12px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--accent-purple)', width: '18px' }}>
                    #{index + 1}
                  </div>
                  <img src={prod.imageUrl} alt={prod.productName} style={{ width: '40px', height: '40px', borderRadius: '4px', objectFit: 'cover' }} />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '0.9rem', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {prod.productName}
                    </div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      {prod.quantitySold} units sold
                    </span>
                  </div>
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.9rem', textAlign: 'right' }}>
                  {formatCurrency(prod.totalSales)}
                </div>
              </div>
            ))}
            {(!stats.topProducts || stats.topProducts.length === 0) && (
              <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '20px' }}>No sales recorded.</div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};

export default Dashboard;
