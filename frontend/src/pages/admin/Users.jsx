import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';
import { toast } from 'react-hot-toast';
import { Shield, Trash2, Mail, Phone, MapPin, Calendar } from 'lucide-react';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [isEditOpen, setIsEditOpen] = useState(false);

  // Form State
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formRole, setFormRole] = useState('CUSTOMER');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await api.get('/users');
      setUsers(response.data);
    } catch (error) {
      toast.error('Failed to load user records', { id: 'users-fetch-err' });
    } finally {
      setLoading(false);
    }
  };

  const handleOpenEdit = (user) => {
    setSelectedUser(user);
    setFormName(user.name);
    setFormEmail(user.email);
    setFormPhone(user.phone || '');
    setFormAddress(user.address || '');
    setFormRole(user.role);
    setIsEditOpen(true);
  };

  const handleOpenDelete = (user) => {
    setSelectedUser(user);
    setIsDeleteOpen(true);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!formName || !formEmail) {
      toast.error('Name and Email are required');
      return;
    }

    const payload = {
      name: formName,
      email: formEmail,
      phone: formPhone,
      address: formAddress,
      role: formRole
    };

    try {
      await api.put(`/users/${selectedUser.id}`, payload);
      toast.success('User updated successfully');
      setIsEditOpen(false);
      fetchUsers(); // reload
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update user');
    }
  };

  const handleDelete = async () => {
    if (!selectedUser) return;
    try {
      await api.delete(`/users/${selectedUser.id}`);
      toast.success('User removed successfully');
      setIsDeleteOpen(false);
      fetchUsers(); // reload
    } catch (error) {
      toast.error('Failed to remove user');
    }
  };

  if (loading && users.length === 0) return <LoadingSpinner />;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }} className="animate-fade-in">
      
      {/* Header */}
      <div>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Access Control & Users</h2>
        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>View and configure registered user accounts, profiles, and workspace roles</span>
      </div>

      {/* Users Table */}
      <div className="table-container">
        <table className="custom-table">
          <thead>
            <tr>
              <th>Avatar</th>
              <th>Full Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Phone</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>
                  <div style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '50%',
                    background: u.role === 'ADMIN' ? 'var(--accent-purple)' : 'rgba(255,255,255,0.05)',
                    border: '1px solid var(--glass-border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '0.9rem'
                  }}>
                    {u.name.substring(0, 2).toUpperCase()}
                  </div>
                </td>
                <td style={{ fontWeight: 700 }}>{u.name}</td>
                <td style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px', borderBottom: 'none', height: '100%', minHeight: '52px' }}>
                  <Mail size={14} color="var(--text-muted)" />
                  {u.email}
                </td>
                <td>
                  <span className={`badge ${u.role === 'ADMIN' ? 'badge-role-admin' : 'badge-role-customer'}`}>
                    {u.role}
                  </span>
                </td>
                <td style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  {u.phone || '—'}
                </td>
                <td style={{ textAlign: 'right' }}>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                    <button className="btn btn-secondary" style={{ padding: '8px 12px', fontSize: '0.85rem' }} onClick={() => handleOpenEdit(u)}>
                      <Shield size={14} />
                      <span>Configure</span>
                    </button>
                    <button className="btn btn-ghost" style={{ padding: '8px', borderRadius: '50%' }} onClick={() => handleOpenDelete(u)} title="Remove User">
                      <Trash2 size={16} color="var(--danger)" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Edit User Modal */}
      <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="Configure User Account">
        <form onSubmit={handleUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Full Name</label>
            <input
              type="text"
              className="form-input"
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-input"
              value={formEmail}
              onChange={(e) => setFormEmail(e.target.value)}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Phone Number</label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
                <Phone size={16} />
              </span>
              <input
                type="text"
                className="form-input"
                style={{ width: '100%', paddingLeft: '48px' }}
                value={formPhone}
                onChange={(e) => setFormPhone(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Shipping Address</label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
                <MapPin size={16} />
              </span>
              <input
                type="text"
                className="form-input"
                style={{ width: '100%', paddingLeft: '48px' }}
                value={formAddress}
                onChange={(e) => setFormAddress(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Workspace Role</label>
            <select
              className="form-select"
              value={formRole}
              onChange={(e) => setFormRole(e.target.value)}
            >
              <option value="CUSTOMER">CUSTOMER (Standard Access)</option>
              <option value="ADMIN">ADMIN (Workspace Control)</option>
            </select>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '15px' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setIsEditOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Apply Changes
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete User Modal */}
      <Modal isOpen={isDeleteOpen} onClose={() => setIsDeleteOpen(false)} title="Remove User Account">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <p>Are you sure you want to remove account <strong>{selectedUser?.name}</strong> ({selectedUser?.email})?</p>
          <p style={{ color: 'var(--danger)', fontSize: '0.85rem' }}>Warning: This action is permanent and will delete all references including shopping carts. If the user has orders, the operation might fail or delete orders.</p>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '10px' }}>
            <button className="btn btn-secondary" onClick={() => setIsDeleteOpen(false)}>Cancel</button>
            <button className="btn btn-danger" onClick={handleDelete}>Delete Account</button>
          </div>
        </div>
      </Modal>

    </div>
  );
};

export default Users;
