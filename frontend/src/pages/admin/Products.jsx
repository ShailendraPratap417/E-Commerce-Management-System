import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';
import { toast } from 'react-hot-toast';
import { Plus, Edit2, Trash2, Search, Filter } from 'lucide-react';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [currentProduct, setCurrentProduct] = useState(null);
  
  // Form State
  const [formName, setFormName] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formPrice, setFormPrice] = useState('');
  const [formStock, setFormStock] = useState('');
  const [formImage, setFormImage] = useState('');
  const [formCategoryId, setFormCategoryId] = useState('');

  useEffect(() => {
    fetchData();
  }, [selectedCategoryFilter]); // refetch when category filter changes

  const fetchData = async () => {
    setLoading(true);
    try {
      const [productsRes, categoriesRes] = await Promise.all([
        api.get('/products', {
          params: {
            category: selectedCategoryFilter || undefined,
          }
        }),
        api.get('/categories')
      ]);
      
      setProducts(productsRes.data);
      setCategories(categoriesRes.data);
    } catch (error) {
      toast.error('Failed to load catalog data', { id: 'prod-fetch-err' });
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAdd = () => {
    setCurrentProduct(null);
    setFormName('');
    setFormDescription('');
    setFormPrice('');
    setFormStock('');
    setFormImage('');
    setFormCategoryId(categories[0]?.id || '');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (prod) => {
    setCurrentProduct(prod);
    setFormName(prod.name);
    setFormDescription(prod.description || '');
    setFormPrice(prod.price.toString());
    setFormStock(prod.stockQuantity.toString());
    setFormImage(prod.imageUrl || '');
    setFormCategoryId(prod.categoryId || prod.category?.id || '');
    setIsModalOpen(true);
  };

  const handleOpenDelete = (prod) => {
    setCurrentProduct(prod);
    setIsDeleteOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formName || !formPrice || !formStock || !formCategoryId) {
      toast.error('Please fill in all required fields');
      return;
    }

    const payload = {
      name: formName,
      description: formDescription,
      price: parseFloat(formPrice),
      stockQuantity: parseInt(formStock),
      imageUrl: formImage || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=500',
      categoryId: parseInt(formCategoryId)
    };

    try {
      if (currentProduct) {
        // Edit
        await api.put(`/products/${currentProduct.id}`, payload);
        toast.success('Product updated successfully!');
      } else {
        // Add
        await api.post('/products', payload);
        toast.success('Product added successfully!');
      }
      setIsModalOpen(false);
      fetchData(); // reload
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save product');
    }
  };

  const handleDelete = async () => {
    if (!currentProduct) return;
    try {
      await api.delete(`/products/${currentProduct.id}`);
      toast.success('Product removed successfully');
      setIsDeleteOpen(false);
      fetchData(); // reload
    } catch (error) {
      toast.error('Failed to remove product');
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.description && p.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const getStockBadgeClass = (qty) => {
    if (qty === 0) return 'badge-cancelled'; // Red
    if (qty < 10) return 'badge-pending';   // Orange
    return 'badge-delivered';                // Green
  };

  const getStockText = (qty) => {
    if (qty === 0) return 'Out of stock';
    if (qty < 10) return `Low stock (${qty})`;
    return `In stock (${qty})`;
  };

  if (loading && products.length === 0) return <LoadingSpinner />;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }} className="animate-fade-in">
      
      {/* Header and Controls */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '15px' }}>
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Product Stock Database</h2>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Add, modify, or retire items from the inventory catalog</span>
        </div>
        
        <button className="btn btn-primary" onClick={handleOpenAdd}>
          <Plus size={16} />
          <span>Add Product</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-card" style={{ padding: '16px 20px', display: 'flex', flexWrap: 'wrap', gap: '15px', alignItems: 'center' }}>
        <div style={{ position: 'relative', flexGrow: 1, minWidth: '240px' }}>
          <Search size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            className="form-input"
            style={{ width: '100%', paddingLeft: '48px' }}
            placeholder="Search items by name or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Filter size={18} color="var(--text-secondary)" />
          <select
            className="form-select"
            value={selectedCategoryFilter}
            onChange={(e) => setSelectedCategoryFilter(e.target.value)}
          >
            <option value="">All Categories</option>
            {categories.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Products Table */}
      <div className="table-container">
        <table className="custom-table">
          <thead>
            <tr>
              <th>Image</th>
              <th>Product Name</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock Status</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.map((prod) => (
              <tr key={prod.id}>
                <td>
                  <img src={prod.imageUrl} alt={prod.name} style={{ width: '45px', height: '45px', objectFit: 'cover', borderRadius: 'var(--radius-sm)', border: '1px solid var(--glass-border)' }} />
                </td>
                <td style={{ fontWeight: 700 }}>
                  <div>{prod.name}</div>
                  <div style={{ fontSize: '0.75rem', fontWeight: 500, color: 'var(--text-secondary)', maxWidth: '250px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {prod.description}
                  </div>
                </td>
                <td>
                  <span className="badge badge-confirmed">
                    {prod.category?.name}
                  </span>
                </td>
                <td style={{ fontWeight: 800 }}>${prod.price.toFixed(2)}</td>
                <td>
                  <span className={`badge ${getStockBadgeClass(prod.stockQuantity)}`}>
                    {getStockText(prod.stockQuantity)}
                  </span>
                </td>
                <td style={{ textAlign: 'right' }}>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                    <button className="btn btn-ghost" style={{ padding: '8px', borderRadius: '50%' }} onClick={() => handleOpenEdit(prod)} title="Edit">
                      <Edit2 size={16} color="var(--text-secondary)" />
                    </button>
                    <button className="btn btn-ghost" style={{ padding: '8px', borderRadius: '50%' }} onClick={() => handleOpenDelete(prod)} title="Delete">
                      <Trash2 size={16} color="var(--danger)" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filteredProducts.length === 0 && (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '30px' }}>
                  No products found matching your search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={currentProduct ? 'Edit Catalog Product' : 'Add Catalog Product'}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Product Name *</label>
            <input
              type="text"
              className="form-input"
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="e.g. Wireless Smart Speaker"
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Product Description</label>
            <textarea
              className="form-input"
              rows="3"
              style={{ resize: 'vertical' }}
              value={formDescription}
              onChange={(e) => setFormDescription(e.target.value)}
              placeholder="Provide a detailed product description..."
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Price ($) *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                className="form-input"
                value={formPrice}
                onChange={(e) => setFormPrice(e.target.value)}
                placeholder="0.00"
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Stock Units *</label>
              <input
                type="number"
                min="0"
                className="form-input"
                value={formStock}
                onChange={(e) => setFormStock(e.target.value)}
                placeholder="0"
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Product Image URL</label>
            <input
              type="text"
              className="form-input"
              value={formImage}
              onChange={(e) => setFormImage(e.target.value)}
              placeholder="https://images.unsplash.com/..."
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Inventory Category *</label>
            <select
              className="form-select"
              value={formCategoryId}
              onChange={(e) => setFormCategoryId(e.target.value)}
            >
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '15px' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save Product
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={isDeleteOpen} onClose={() => setIsDeleteOpen(false)} title="Confirm Retirement">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <p>Are you sure you want to retire <strong>{currentProduct?.name}</strong> from the catalog?</p>
          <p style={{ color: 'var(--danger)', fontSize: '0.85rem' }}>This action is permanent. If this product is referenced in existing customer orders, it might cause references to retain historical state.</p>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '10px' }}>
            <button className="btn btn-secondary" onClick={() => setIsDeleteOpen(false)}>Cancel</button>
            <button className="btn btn-danger" onClick={handleDelete}>Retire Item</button>
          </div>
        </div>
      </Modal>

    </div>
  );
};

export default Products;
