import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';
import { toast } from 'react-hot-toast';
import { Eye, Clock, MapPin, CreditCard, User } from 'lucide-react';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Modal State
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await api.get('/orders');
      setOrders(response.data);
    } catch (error) {
      toast.error('Failed to retrieve customer orders', { id: 'ord-fetch-err' });
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDetail = (order) => {
    setSelectedOrder(order);
    setIsDetailOpen(true);
  };

  const handleStatusChange = async (newStatus) => {
    if (!selectedOrder) return;
    setUpdatingStatus(true);
    try {
      const response = await api.put(`/orders/${selectedOrder.id}/status`, {
        status: newStatus
      });
      toast.success(`Order #${selectedOrder.id} status updated to ${newStatus}`);
      setSelectedOrder(response.data); // Update modal view
      
      // Update local orders list state
      setOrders(prev => prev.map(o => o.id === selectedOrder.id ? response.data : o));
    } catch (error) {
      toast.error('Failed to change order status');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const filteredOrders = statusFilter === 'ALL' 
    ? orders 
    : orders.filter(o => o.status === statusFilter);

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(val);
  };

  const getStatusBadgeClass = (status) => {
    return `badge-${status?.toLowerCase()}`;
  };

  const STATUS_LIST = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

  if (loading && orders.length === 0) return <LoadingSpinner />;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }} className="animate-fade-in">
      
      {/* Header */}
      <div>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Customer Order Registry</h2>
        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Track customer shipments, process invoices, and manage dispatch life-cycle</span>
      </div>

      {/* Tabs Filter */}
      <div className="glass-card" style={{ padding: '10px 20px', display: 'flex', flexWrap: 'wrap', gap: '8px', background: 'rgba(15, 18, 29, 0.3)' }}>
        <button 
          className={`btn ${statusFilter === 'ALL' ? 'btn-primary' : 'btn-ghost'}`} 
          style={{ padding: '8px 16px', fontSize: '0.85rem' }}
          onClick={() => setStatusFilter('ALL')}
        >
          All Orders ({orders.length})
        </button>
        {STATUS_LIST.map(status => {
          const count = orders.filter(o => o.status === status).length;
          return (
            <button 
              key={status}
              className={`btn ${statusFilter === status ? 'btn-primary' : 'btn-ghost'}`} 
              style={{ padding: '8px 16px', fontSize: '0.85rem' }}
              onClick={() => setStatusFilter(status)}
            >
              {status} ({count})
            </button>
          );
        })}
      </div>

      {/* Orders Table */}
      <div className="table-container">
        <table className="custom-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Date</th>
              <th>Customer</th>
              <th>Items</th>
              <th>Total Amount</th>
              <th>Status</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map((ord) => (
              <tr key={ord.id}>
                <td style={{ fontWeight: 700, color: 'var(--accent-cyan)' }}>#{ord.id}</td>
                <td style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  <Clock size={14} />
                  {new Date(ord.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                </td>
                <td>
                  <div style={{ fontWeight: 700 }}>{ord.user?.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{ord.user?.email}</div>
                </td>
                <td>{ord.items?.length || 0} items</td>
                <td style={{ fontWeight: 800 }}>{formatCurrency(ord.totalAmount)}</td>
                <td>
                  <span className={`badge ${getStatusBadgeClass(ord.status)}`}>
                    {ord.status}
                  </span>
                </td>
                <td style={{ textAlign: 'right' }}>
                  <button className="btn btn-secondary" style={{ padding: '8px 14px', fontSize: '0.85rem' }} onClick={() => handleOpenDetail(ord)}>
                    <Eye size={14} />
                    <span>View Detail</span>
                  </button>
                </td>
              </tr>
            ))}
            {filteredOrders.length === 0 && (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '30px' }}>
                  No orders found under this filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Order Detail Modal */}
      <Modal isOpen={isDetailOpen} onClose={() => setIsDetailOpen(false)} title={`Order Details #${selectedOrder?.id}`}>
        {selectedOrder && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            {/* Customer Details */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '15px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '15px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: 700 }}>Shipping Destination</span>
                <div style={{ display: 'flex', gap: '6px', fontSize: '0.9rem', lineHeight: 1.4 }}>
                  <MapPin size={16} color="var(--accent-cyan)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <div>{selectedOrder.user?.name}</div>
                    <div style={{ color: 'var(--text-secondary)', marginTop: '2px' }}>{selectedOrder.shippingAddress}</div>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: 700 }}>Payment Method</span>
                <div style={{ display: 'flex', gap: '6px', alignItems: 'center', fontSize: '0.9rem' }}>
                  <CreditCard size={16} color="var(--accent-purple)" />
                  <span>{selectedOrder.paymentMethod}</span>
                </div>
              </div>
            </div>

            {/* Change Status Dropdown */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(255,255,255,0.02)', padding: '12px 16px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--glass-border)' }}>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>DISPATCH STATUS</span>
                <div style={{ marginTop: '2px' }}>
                  <span className={`badge ${getStatusBadgeClass(selectedOrder.status)}`}>
                    {selectedOrder.status}
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Update:</span>
                <select
                  className="form-select"
                  style={{ padding: '6px 12px', fontSize: '0.85rem' }}
                  disabled={updatingStatus}
                  value={selectedOrder.status}
                  onChange={(e) => handleStatusChange(e.target.value)}
                >
                  {STATUS_LIST.map(st => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Order Items List */}
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: 700, display: 'block', marginBottom: '10px' }}>Order Items</span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '220px', overflowY: 'auto', paddingRight: '5px' }}>
                {selectedOrder.items && selectedOrder.items.map(item => (
                  <div key={item.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-sm)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <img src={item.product?.imageUrl} alt={item.product?.name} style={{ width: '36px', height: '36px', borderRadius: '4px', objectFit: 'cover' }} />
                      <div>
                        <div style={{ fontSize: '0.9rem', fontWeight: 700 }}>{item.product?.name}</div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                          Qty: {item.quantity} × ${item.price.toFixed(2)}
                        </span>
                      </div>
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                      ${(item.quantity * item.price).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Total Summary */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--glass-border)', paddingTop: '15px', marginTop: '10px' }}>
              <span style={{ fontSize: '1rem', fontWeight: 700 }}>Grand Total:</span>
              <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--accent-cyan)' }}>
                {formatCurrency(selectedOrder.totalAmount)}
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
              <button className="btn btn-secondary" onClick={() => setIsDetailOpen(false)}>
                Close Invoice
              </button>
            </div>

          </div>
        )}
      </Modal>

    </div>
  );
};

export default Orders;
