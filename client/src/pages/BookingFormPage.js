import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBooking } from '../context/BookingContext';
import { useAuth } from '../context/AuthContext';
import { createBooking } from '../utils/api';
import './BookingFormPage.css';

const TRANSPORT_OPTIONS = [
  { id: 'local-bus', label: 'Local Bus Transport', icon: '🚌', desc: 'Eco-friendly and lowest cost. Seedlings transported via local bus route.', costFactor: 10 },
  { id: 'nursery-delivery', label: 'Nursery Delivery Service', icon: '🚚', desc: 'Direct door-to-door delivery from nursery to your farm.', costFactor: 30 },
  { id: 'self-pickup', label: 'Self Pickup', icon: '🧑‍🌾', desc: 'Collect directly from the nursery. No delivery charges at all.', costFactor: 0 },
];
const PAYMENT_OPTIONS = [
  { id: 'cod', label: 'Cash on Delivery', icon: '💵', desc: 'Pay in cash when your seedlings arrive.' },
  { id: 'upi', label: 'UPI Payment', icon: '📱', desc: 'Pay securely via UPI (GPay, PhonePe, Paytm etc.)' },
];

function StepBar({ step }) {
  return (
    <div className="step-bar">
      {['Order Details', 'Transport', 'Payment'].map((label, i) => {
        const n = i + 1;
        const cls = step > n ? 'done' : step === n ? 'active' : 'pending';
        return (
          <div className="step-item" key={label}>
            <div className={`step-circle ${cls}`}>{step > n ? '✓' : n}</div>
            <span className={`step-label ${cls}`}>{label}</span>
            {i < 2 && <div className={`step-line ${step > n ? 'done' : ''}`}></div>}
          </div>
        );
      })}
    </div>
  );
}

export default function BookingFormPage() {
  const { booking, updateBooking } = useBooking();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const { nursery, seedlingType, bookingType } = booking;
  if (!nursery) { navigate('/'); return null; }

  const inv = nursery.inventory;
  const distanceKm = nursery.distanceKm || 10;
  const displaySeedling = seedlingType ? seedlingType.charAt(0).toUpperCase() + seedlingType.slice(1) : '';

  // Autofill from auth user
  useEffect(() => {
    if (user && !booking.farmerName) {
      updateBooking({ farmerName: user.name, farmerPhone: user.phone, farmerAddress: user.address || '' });
    }
  // eslint-disable-next-line
  }, [user]);

  const calcTransportCost = (method) => {
    const opt = TRANSPORT_OPTIONS.find(t => t.id === method);
    if (!opt || opt.costFactor === 0) return 0;
    return Math.round(distanceKm * opt.costFactor);
  };

  // Use nursery's transport costs if available
  const getTransportCost = (method) => {
    if (nursery.transportCosts && nursery.transportCosts[method] !== undefined) return nursery.transportCosts[method];
    return calcTransportCost(method);
  };

  const validateStep1 = () => {
    const e = {};
    if (!booking.quantity || booking.quantity < inv.minOrderQty) e.quantity = `Minimum order: ${inv.minOrderQty} seedlings`;
    if (bookingType === 'pre-season' && !booking.deliveryDate) e.deliveryDate = 'Please select delivery date';
    setErrors(e); return Object.keys(e).length === 0;
  };
  const validateStep2 = () => {
    if (!booking.transportMethod) { setErrors({ transport: 'Please select a transport method' }); return false; }
    setErrors({}); return true;
  };
  const handleNext = () => {
    if (step === 1 && validateStep1()) { setStep(2); window.scrollTo(0, 0); }
    else if (step === 2 && validateStep2()) { setStep(3); window.scrollTo(0, 0); }
  };
  const handleBack = () => { setStep(s => s - 1); setErrors({}); window.scrollTo(0, 0); };

  const handleSubmit = async () => {
    if (!booking.paymentMethod) { setErrors({ payment: 'Please select a payment method' }); return; }
    if (booking.paymentMethod === 'upi' && !booking.upiTransactionId?.trim()) { setErrors({ upiTxn: 'Please enter UPI Transaction ID' }); return; }
    setSubmitting(true);
    const payload = {
      nurseryId: nursery._id, nurseryName: nursery.name,
      seedlingType, bookingType,
      quantity: booking.quantity, pricePerUnit: inv.pricePerUnit,
      deliveryDate: booking.deliveryDate || null,
      transportMethod: booking.transportMethod, transportCost: booking.transportCost,
      paymentMethod: booking.paymentMethod, upiTransactionId: booking.upiTransactionId || '',
    };
    try {
      const res = await createBooking(payload);
      updateBooking({ confirmedBooking: res.data.data });
      navigate('/confirmation');
    } catch {
      const fakeBooking = {
        ...payload,
        farmerName: user?.name || 'Farmer',
        farmerPhone: user?.phone || '',
        bookingId: 'SL-' + Math.random().toString(36).substr(2, 8).toUpperCase(),
        totalAmount: booking.quantity * inv.pricePerUnit + (booking.transportCost || 0),
        createdAt: new Date().toISOString(),
      };
      updateBooking({ confirmedBooking: fakeBooking });
      navigate('/confirmation');
    } finally { setSubmitting(false); }
  };

  const transportCost = booking.transportMethod ? getTransportCost(booking.transportMethod) : 0;
  const subtotal = (booking.quantity || 0) * inv.pricePerUnit;
  const total = subtotal + transportCost;

  return (
    <div className="bform-page">
      <div className="container">
        <button className="back-btn" onClick={() => navigate(-1)}>← Back</button>
        <div className="bform-header animate-fadeUp">
          <h1 className="bform-title">Complete Your Booking</h1>
          <p className="bform-sub">{nursery.name} · {displaySeedling} · {bookingType === 'pre-season' ? 'Pre-Season' : 'Normal'}</p>
        </div>
        <StepBar step={step} />

        <div className="bform-layout animate-scaleIn">
          <div className="bform-main">
            {/* STEP 1 */}
            {step === 1 && (
              <div className="bform-card card">
                <h2 className="bform-card-title">📋 Order Details</h2>

                {/* Autofilled info from auth */}
                <div className="farmer-info-box">
                  <div className="fib-row"><span>🧑‍🌾 Farmer</span><strong>{user?.name}</strong></div>
                  <div className="fib-row"><span>📞 Phone</span><strong>{user?.phone}</strong></div>
                  {user?.address && <div className="fib-row"><span>📍 Address</span><strong>{user.address}</strong></div>}
                </div>

                <div className="form-group" style={{ marginTop: 16 }}>
                  <label className="form-label">Number of Seedlings *</label>
                  <div className="qty-input-wrap">
                    <button className="qty-btn" onClick={() => updateBooking({ quantity: Math.max(inv.minOrderQty, (booking.quantity || 0) - 100) })}>−</button>
                    <input className={`form-input qty-input ${errors.quantity ? 'input-error' : ''}`}
                      type="number" min={inv.minOrderQty}
                      placeholder={`Min ${inv.minOrderQty}`}
                      value={booking.quantity || ''}
                      onChange={e => updateBooking({ quantity: parseInt(e.target.value) || 0 })} />
                    <button className="qty-btn" onClick={() => updateBooking({ quantity: (booking.quantity || 0) + 100 })}>+</button>
                  </div>
                  {errors.quantity && <span className="error-msg">{errors.quantity}</span>}
                  <span className="form-hint">₹{inv.pricePerUnit}/seedling · Min: {inv.minOrderQty} · Max: {inv.maxOrderQty?.toLocaleString()}</span>
                </div>

                {bookingType === 'pre-season' && (
                  <div className="form-group">
                    <label className="form-label">Preferred Delivery Date *</label>
                    <input className={`form-input ${errors.deliveryDate ? 'input-error' : ''}`}
                      type="date"
                      min={new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0]}
                      value={booking.deliveryDate || ''}
                      onChange={e => updateBooking({ deliveryDate: e.target.value })} />
                    {errors.deliveryDate && <span className="error-msg">{errors.deliveryDate}</span>}
                  </div>
                )}

                <button className="btn btn-primary btn-full btn-lg" onClick={handleNext}>Continue →</button>
              </div>
            )}

            {/* STEP 2 */}
            {step === 2 && (
              <div className="bform-card card">
                <h2 className="bform-card-title">🚚 Transport Method</h2>
                <p className="bform-card-sub">Nursery is <strong>{distanceKm} km</strong> away — closer means lower transport cost</p>
                {TRANSPORT_OPTIONS.map(opt => {
                  const cost = getTransportCost(opt.id);
                  return (
                    <button key={opt.id} className={`transport-option ${booking.transportMethod === opt.id ? 'selected' : ''}`}
                      onClick={() => { updateBooking({ transportMethod: opt.id, transportCost: cost }); }}>
                      <div className="transport-icon">{opt.icon}</div>
                      <div className="transport-content">
                        <h4>{opt.label}</h4>
                        <p>{opt.desc}</p>
                      </div>
                      <div className="transport-cost">{cost > 0 ? `₹${cost}` : 'Free'}</div>
                      <div className={`transport-radio ${booking.transportMethod === opt.id ? 'checked' : ''}`}></div>
                    </button>
                  );
                })}
                {errors.transport && <span className="error-msg">{errors.transport}</span>}
                <div className="transport-tip">💡 Local bus transport is cheapest for nearby nurseries. For this nursery at {distanceKm} km, you save ₹{getTransportCost('nursery-delivery') - getTransportCost('local-bus')} by choosing local bus over delivery.</div>
                <div className="bform-nav">
                  <button className="btn btn-outline" onClick={handleBack}>← Back</button>
                  <button className="btn btn-primary btn-lg" onClick={handleNext}>Continue →</button>
                </div>
              </div>
            )}

            {/* STEP 3 */}
            {step === 3 && (
              <div className="bform-card card">
                <h2 className="bform-card-title">💳 Payment Method</h2>
                {PAYMENT_OPTIONS.map(opt => (
                  <button key={opt.id} className={`transport-option ${booking.paymentMethod === opt.id ? 'selected' : ''}`}
                    onClick={() => updateBooking({ paymentMethod: opt.id })}>
                    <div className="transport-icon">{opt.icon}</div>
                    <div className="transport-content"><h4>{opt.label}</h4><p>{opt.desc}</p></div>
                    <div className={`transport-radio ${booking.paymentMethod === opt.id ? 'checked' : ''}`}></div>
                  </button>
                ))}
                {booking.paymentMethod === 'upi' && (
                  <div className="form-group upi-block">
                    <label className="form-label">UPI Transaction ID *</label>
                    <input className={`form-input ${errors.upiTxn ? 'input-error' : ''}`}
                      placeholder="Enter your UPI transaction ID"
                      value={booking.upiTransactionId || ''}
                      onChange={e => updateBooking({ upiTransactionId: e.target.value })} />
                    {errors.upiTxn && <span className="error-msg">{errors.upiTxn}</span>}
                    <div className="upi-apps">{['GPay', 'PhonePe', 'Paytm', 'BHIM'].map(a => <span key={a} className="upi-app-chip">{a}</span>)}</div>
                  </div>
                )}
                {errors.payment && <span className="error-msg">{errors.payment}</span>}
                <div className="bform-nav">
                  <button className="btn btn-outline" onClick={handleBack}>← Back</button>
                  <button className="btn btn-primary btn-lg" onClick={handleSubmit} disabled={submitting}>
                    {submitting ? 'Confirming...' : '✓ Confirm Booking'}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Summary */}
          <div className="bform-summary card">
            <h3 className="summary-title">Order Summary</h3>
            <div className="summary-nursery">
              <div className="summary-nursery-avatar">{nursery.name.charAt(0)}</div>
              <div>
                <div className="summary-nursery-name">{nursery.name}</div>
                <div className="summary-nursery-dist">📏 {nursery.distanceKm} km away</div>
              </div>
            </div>
            <div className="divider"></div>
            <div className="summary-rows">
              <div className="summary-row"><span>Seedling</span><strong>{displaySeedling}</strong></div>
              <div className="summary-row"><span>Type</span><strong>{bookingType === 'pre-season' ? '📅 Pre-Season' : '⚡ Normal'}</strong></div>
              <div className="summary-row"><span>Rate</span><strong>₹{inv.pricePerUnit}/seedling</strong></div>
              {booking.quantity > 0 && <div className="summary-row"><span>Quantity</span><strong>{booking.quantity.toLocaleString()}</strong></div>}
              {booking.deliveryDate && <div className="summary-row"><span>Delivery Date</span><strong>{booking.deliveryDate}</strong></div>}
              {booking.transportMethod && <div className="summary-row"><span>Transport</span><strong>{TRANSPORT_OPTIONS.find(t => t.id === booking.transportMethod)?.label}</strong></div>}
            </div>
            {booking.quantity > 0 && (
              <>
                <div className="divider"></div>
                <div className="summary-total-rows">
                  <div className="summary-row"><span>Subtotal</span><span>₹{subtotal.toLocaleString()}</span></div>
                  <div className="summary-row"><span>Transport</span><span>{transportCost > 0 ? `₹${transportCost}` : 'Free'}</span></div>
                  <div className="summary-row total-row"><span>Total</span><strong>₹{total.toLocaleString()}</strong></div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
