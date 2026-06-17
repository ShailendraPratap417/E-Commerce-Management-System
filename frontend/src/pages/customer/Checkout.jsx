import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, MapPin, CreditCard, Package, ArrowRight, ArrowLeft, ShoppingBag } from 'lucide-react';
import api from '../../api/axios';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import LoadingSpinner from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';

const STEPS = ['Cart Review', 'Shipping', 'Payment', 'Confirm'];

const paymentMethods = [
  { id: 'CREDIT_CARD', label: 'Credit / Debit Card', icon: '💳', desc: 'Visa, Mastercard, Amex' },
  { id: 'PAYPAL', label: 'PayPal', icon: '🅿️', desc: 'Pay with your PayPal account' },
  { id: 'CASH_ON_DELIVERY', label: 'Cash on Delivery', icon: '💵', desc: 'Pay when your order arrives' },
];

const Checkout = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [orderId, setOrderId] = useState(null);
  const [shipping, setShipping] = useState({
    fullName: '', phone: '', addressLine1: '',
    city: '', state: '', zip: '', country: 'US',
  });
  const [paymentMethod, setPaymentMethod] = useState('CREDIT_CARD');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const fetchCart = async () => {
      try {
        const res = await api.get('/cart');
        if (!res.data?.items?.length) {
          toast.error('Your cart is empty');
          navigate('/cart');
          return;
        }
        setCart(res.data);
      } catch {
        toast.error('Failed to load cart');
        navigate('/cart');
      } finally {
        setLoading(false);
      }
    };
    fetchCart();
  }, [navigate]);

  const validateShipping = () => {
    const errs = {};
    if (!shipping.fullName.trim()) errs.fullName = 'Full name is required';
    if (!shipping.phone.trim()) errs.phone = 'Phone is required';
    if (!shipping.addressLine1.trim()) errs.addressLine1 = 'Address is required';
    if (!shipping.city.trim()) errs.city = 'City is required';
    if (!shipping.state.trim()) errs.state = 'State is required';
    if (!shipping.zip.trim()) errs.zip = 'ZIP code is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => {
    if (step === 1 && !validateShipping()) return;
    setStep(s => s + 1);
  };

  const handlePlaceOrder = async () => {
    setPlacing(true);
    try {
      const items = cart.items.map(item => ({ productId: item.productId, quantity: item.quantity }));
      const address = `${shipping.fullName}, ${shipping.addressLine1}, ${shipping.city}, ${shipping.state} ${shipping.zip}, ${shipping.country}. Phone: ${shipping.phone}`;
      const res = await api.post('/orders', { items, address, paymentMethod });
      setOrderId(res.data.id || res.data.orderId);
      setStep(4); // Success step
      toast.success('Order placed successfully! 🎉');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setPlacing(false);
    }
  };

  const subtotal = cart?.items?.reduce((s, i) => s + i.price * i.quantity, 0) || 0;
  const shippingCost = subtotal > 50 ? 0 : 9.99;
  const total = subtotal + shippingCost;

  if (loading) return (
    <div className="app-container">
      <Sidebar />
      <div className="main-content"><Navbar title="Checkout" /><LoadingSpinner /></div>
    </div>
  );

  // Success screen
  if (step === 4) return (
    <div className="app-container">
      <Sidebar />
      <div className="main-content">
        <Navbar title="Order Confirmed" />
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: '24px', textAlign: 'center' }}>
          <div style={{
            width: '120px', height: '120px',
            background: 'rgba(16,185,129,0.1)',
            borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: '2px solid rgba(16,185,129,0.3)',
            animation: 'fadeIn 0.6s ease',
          }}>
            <CheckCircle size={60} color="var(--success)" />
          </div>
          <div className="animate-fade-in">
            <h1 style={{ fontSize: '2rem', fontWeight: 900, marginBottom: '12px' }}>Order Placed!</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginBottom: '8px' }}>
              Thank you for your order. We'll send you a confirmation shortly.
            </p>
            {orderId && (
              <p style={{ color: 'var(--accent-cyan)', fontWeight: 700, marginBottom: '24px' }}>
                Order ID: #{orderId}
              </p>
            )}
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button className="btn btn-primary" onClick={() => navigate('/my-orders')} style={{ gap: '8px' }}>
                <Package size={16} /> Track My Orders
              </button>
              <button className="btn btn-secondary" onClick={() => navigate('/shop')} style={{ gap: '8px' }}>
                <ShoppingBag size={16} /> Continue Shopping
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-content">
        <Navbar title="Checkout" />

        {/* Step Indicator */}
        <div className="glass-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            {STEPS.map((label, i) => (
              <React.Fragment key={label}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                  <div style={{
                    width: '36px', height: '36px', borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 800, fontSize: '0.875rem',
                    background: step > i ? 'var(--success)' : step === i ? 'var(--accent-gradient)' : 'rgba(255,255,255,0.05)',
                    border: step === i ? 'none' : step > i ? 'none' : '2px solid var(--glass-border)',
                    color: step >= i ? '#fff' : 'var(--text-muted)',
                    transition: 'all 0.3s ease',
                    boxShadow: step === i ? 'var(--accent-glow)' : 'none',
                  }}>
                    {step > i ? '✓' : i + 1}
                  </div>
                  <span style={{ fontSize: '0.7rem', fontWeight: 600, color: step >= i ? 'var(--text-primary)' : 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                    {label}
                  </span>
                </div>
                {i < STEPS.length - 1 && (
                  <div style={{ flex: 1, height: '2px', background: step > i ? 'var(--success)' : 'var(--glass-border)', margin: '0 8px', marginBottom: '22px', transition: 'background 0.3s ease' }} />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '24px', alignItems: 'start' }}>
          {/* Main Step Content */}
          <div className="glass-card animate-fade-in" key={step}>
            {/* Step 0: Cart Review */}
            {step === 0 && (
              <div>
                <h2 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <ShoppingBag size={20} color="var(--accent-purple)" /> Review Your Cart
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {cart?.items?.map(item => (
                    <div key={item.productId} style={{ display: 'flex', gap: '14px', alignItems: 'center', padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--glass-border)' }}>
                      <img
                        src={item.imageUrl || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=100&h=80&fit=crop'}
                        alt={item.productName}
                        style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '6px' }}
                        onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=100&h=80&fit=crop'; }}
                      />
                      <div style={{ flex: 1 }}>
                        <p style={{ fontWeight: 700, fontSize: '0.9rem' }}>{item.productName}</p>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Qty: {item.quantity}</p>
                      </div>
                      <span style={{ fontWeight: 800, background: 'var(--accent-gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                        ${(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Step 1: Shipping */}
            {step === 1 && (
              <div>
                <h2 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <MapPin size={20} color="var(--accent-purple)" /> Shipping Address
                </h2>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  {[
                    { key: 'fullName', label: 'Full Name', placeholder: 'John Doe', col: 2 },
                    { key: 'phone', label: 'Phone Number', placeholder: '+1 (555) 000-0000', col: 1 },
                    { key: 'addressLine1', label: 'Address', placeholder: '123 Main Street', col: 2 },
                    { key: 'city', label: 'City', placeholder: 'New York', col: 1 },
                    { key: 'state', label: 'State', placeholder: 'NY', col: 1 },
                    { key: 'zip', label: 'ZIP Code', placeholder: '10001', col: 1 },
                    { key: 'country', label: 'Country', placeholder: 'US', col: 1 },
                  ].map(field => (
                    <div key={field.key} className="form-group" style={{ gridColumn: `span ${field.col}`, marginBottom: 0 }}>
                      <label className="form-label">{field.label}</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder={field.placeholder}
                        value={shipping[field.key]}
                        onChange={e => { setShipping(p => ({ ...p, [field.key]: e.target.value })); if (errors[field.key]) setErrors(p => ({ ...p, [field.key]: '' })); }}
                        style={{ borderColor: errors[field.key] ? 'var(--danger)' : undefined }}
                      />
                      {errors[field.key] && <span style={{ fontSize: '0.75rem', color: 'var(--danger)' }}>{errors[field.key]}</span>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Step 2: Payment */}
            {step === 2 && (
              <div>
                <h2 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CreditCard size={20} color="var(--accent-purple)" /> Payment Method
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {paymentMethods.map(m => (
                    <label
                      key={m.id}
                      style={{
                        display: 'flex', alignItems: 'center', gap: '16px',
                        padding: '18px 20px', borderRadius: 'var(--radius-md)', cursor: 'pointer',
                        border: `2px solid ${paymentMethod === m.id ? 'rgba(139,92,246,0.5)' : 'var(--glass-border)'}`,
                        background: paymentMethod === m.id ? 'rgba(139,92,246,0.08)' : 'rgba(255,255,255,0.02)',
                        transition: 'all 0.2s ease',
                        boxShadow: paymentMethod === m.id ? 'var(--accent-glow)' : 'none',
                      }}
                    >
                      <input type="radio" name="payment" value={m.id} checked={paymentMethod === m.id} onChange={() => setPaymentMethod(m.id)} style={{ display: 'none' }} />
                      <div style={{
                        width: '20px', height: '20px', borderRadius: '50%', border: '2px solid',
                        borderColor: paymentMethod === m.id ? 'var(--accent-purple)' : 'var(--text-muted)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                      }}>
                        {paymentMethod === m.id && <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--accent-purple)' }} />}
                      </div>
                      <span style={{ fontSize: '1.5rem' }}>{m.icon}</span>
                      <div>
                        <p style={{ fontWeight: 700, marginBottom: '2px' }}>{m.label}</p>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{m.desc}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Step 3: Confirm */}
            {step === 3 && (
              <div>
                <h2 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle size={20} color="var(--accent-purple)" /> Order Confirmation
                </h2>
                {/* Summary rows */}
                {[
                  { label: 'Items', val: `${cart?.items?.length} product(s)` },
                  { label: 'Shipping to', val: `${shipping.addressLine1}, ${shipping.city}, ${shipping.state}` },
                  { label: 'Payment', val: paymentMethods.find(m => m.id === paymentMethod)?.label },
                  { label: 'Total Amount', val: `$${total.toFixed(2)}`, highlight: true },
                ].map(row => (
                  <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0', borderBottom: '1px solid var(--glass-border)' }}>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{row.label}</span>
                    <span style={{
                      fontWeight: 700,
                      ...(row.highlight ? { fontSize: '1.3rem', background: 'var(--accent-gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' } : {})
                    }}>{row.val}</span>
                  </div>
                ))}
                <div style={{ marginTop: '20px', padding: '16px', background: 'rgba(16,185,129,0.05)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 'var(--radius-sm)' }}>
                  <p style={{ fontSize: '0.875rem', color: 'var(--success)' }}>
                    ✅ By placing this order, you agree to our Terms of Service and Privacy Policy.
                  </p>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '28px', paddingTop: '20px', borderTop: '1px solid var(--glass-border)' }}>
              <button
                onClick={() => step === 0 ? navigate('/cart') : setStep(s => s - 1)}
                className="btn btn-secondary"
                style={{ gap: '8px' }}
              >
                <ArrowLeft size={15} /> {step === 0 ? 'Back to Cart' : 'Previous'}
              </button>
              {step < 3 ? (
                <button onClick={handleNext} className="btn btn-primary" style={{ gap: '8px' }}>
                  Next <ArrowRight size={15} />
                </button>
              ) : (
                <button onClick={handlePlaceOrder} disabled={placing} className="btn btn-primary" style={{ gap: '8px', minWidth: '160px' }}>
                  {placing ? (
                    <><div style={{ width: '14px', height: '14px', border: '2px solid rgba(255,255,255,0.3)', borderTop: '2px solid #fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} /> Placing Order...</>
                  ) : (
                    <><CheckCircle size={15} /> Place Order</>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Order Summary */}
          <div className="glass-card" style={{ position: 'sticky', top: '20px' }}>
            <h3 style={{ fontWeight: 800, marginBottom: '16px', fontSize: '1rem' }}>Order Summary</h3>
            {cart?.items?.map(item => (
              <div key={item.productId} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '8px', gap: '12px' }}>
                <span style={{ color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
                  {item.productName} ×{item.quantity}
                </span>
                <span style={{ fontWeight: 600, flexShrink: 0 }}>${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
            <div style={{ height: '1px', background: 'var(--glass-border)', margin: '16px 0' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.875rem' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px', fontSize: '0.875rem' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Shipping</span>
              <span style={{ color: shippingCost === 0 ? 'var(--success)' : undefined }}>{shippingCost === 0 ? 'FREE' : `$${shippingCost.toFixed(2)}`}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800 }}>
              <span>Total</span>
              <span style={{ fontSize: '1.3rem', background: 'var(--accent-gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                ${total.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
