import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getNurseryBookings, updateBookingStatus } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import './NurseryOrders.css';

const STATUSES = ['confirmed', 'processing', 'packed', 'dispatched', 'delivered', 'cancelled'];
const STATUS_ICONS = { confirmed: '✓', processing: '⚙️', packed: '📦', dispatched: '🚚', delivered: '✅', cancelled: '✗' };
const TRANSPORT_LABELS = { 'local-bus': '🚌 Local Bus', 'nursery-delivery': '🚚 Nursery Delivery', 'self-pickup': '🧑‍🌾 Self Pickup' };
const PAYMENT_LABELS = { cod: '💵 COD', upi: '📱 UPI' };

export default function NurseryOrders() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [updating, setUpdating] = useState({});
  const [notes, setNotes] = useState({});
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    if (!user?.nurseryId) return;
    getNurseryBookings(user.nurseryId)
      .then(res => setBookings(res.data.data))
      .catch(() => setBookings([]))
      .finally(() => setLoading(false));
  }, [user]);

  const handleStatusUpdate = async (bookingId, newStatus) => {
    setUpdating(u => ({ ...u, [bookingId]: true }));
    try {
      const res = await updateBookingStatus(bookingId, newStatus, notes[bookingId] || '');
      setBookings(bs => bs.map(b => b.bookingId === bookingId ? res.data.data : b));
    } catch {}
    setUpdating(u => ({ ...u, [bookingId]: false }));
  };

  const filtered = filter === 'all' ? bookings : bookings.filter(b => b.bookingStatus === filter);

  return (
    <div className="no-page">
      <div className="container">
        <div className="no-header animate-fadeUp">
          <button className="back-btn" onClick={() => navigate('/nursery-dashboard')}>← Dashboard</button>
          <h1 className="no-title">Manage Orders</h1>
        </div>

        {/* Filter */}
        <div className="no-filters animate-fadeUp" style={{ animationDelay: '0.1s' }}>
          {['all', ...STATUSES].map(f => (
            <button key={f} className={`fd-filter-btn ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
              {f === 'all' ? `All (${bookings.length})` : `${STATUS_ICONS[f]} ${f.charAt(0).toUpperCase() + f.slice(1)} (${bookings.filter(b => b.bookingStatus === f).length})`}
            </button>
          ))}
        </div>

        {loading ? <div className="spinner"></div> : filtered.length === 0 ? (
          <div className="nd2-empty" style={{ padding: '60px 24px', textAlign: 'center' }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>📦</div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 22 }}>{filter === 'all' ? 'No orders yet' : `No ${filter} orders`}</h3>
          </div>
        ) : (
          <div className="no-orders">
            {filtered.map(b => (
              <div className="no-order-card card" key={b._id}>
                <div className="no-card-header" onClick={() => setExpanded(expanded === b._id ? null : b._id)}>
                  <div className="no-header-left">
                    <div className="no-booking-id">{b.bookingId}</div>
                    <div className="no-farmer-name">{b.farmerName}</div>
                    <div className="no-farmer-phone">📞 {b.farmerPhone}</div>
                  </div>
                  <div className="no-header-center">
                    <div className="no-seedling">{b.seedlingType.charAt(0).toUpperCase() + b.seedlingType.slice(1)} × {Number(b.quantity).toLocaleString()}</div>
                    <div className="no-transport">{TRANSPORT_LABELS[b.transportMethod]}</div>
                    <div className="no-payment">{PAYMENT_LABELS[b.paymentMethod]}</div>
                  </div>
                  <div className="no-header-right">
                    <div className="no-amount">₹{b.totalAmount.toLocaleString()}</div>
                    <div className={`nd2-order-status st-${b.bookingStatus}`}>{STATUS_ICONS[b.bookingStatus]} {b.bookingStatus}</div>
                    <div className="no-expand">{expanded === b._id ? '▲' : '▼'}</div>
                  </div>
                </div>

                {expanded === b._id && (
                  <div className="no-expanded">
                    <div className="no-detail-grid">
                      <div className="no-detail"><span>Booking Type</span><strong>{b.bookingType === 'pre-season' ? '📅 Pre-Season' : '⚡ Normal'}</strong></div>
                      <div className="no-detail"><span>Price/Seedling</span><strong>₹{b.pricePerUnit}</strong></div>
                      <div className="no-detail"><span>Transport Cost</span><strong>{b.transportCost > 0 ? `₹${b.transportCost}` : 'Free'}</strong></div>
                      {b.deliveryDate && <div className="no-detail"><span>Requested Delivery</span><strong>{new Date(b.deliveryDate).toLocaleDateString('en-IN')}</strong></div>}
                      {b.farmerAddress && <div className="no-detail"><span>Farmer Address</span><strong>{b.farmerAddress}</strong></div>}
                      <div className="no-detail"><span>Ordered On</span><strong>{new Date(b.createdAt).toLocaleDateString('en-IN')}</strong></div>
                    </div>

                    {b.bookingStatus !== 'delivered' && b.bookingStatus !== 'cancelled' && (
                      <div className="no-action-box">
                        <h4 className="no-action-title">Update Order Status</h4>
                        <div className="no-action-form">
                          <textarea
                            className="form-input"
                            placeholder="Add a note for the farmer (e.g., dispatch time, bus route, pickup instructions)"
                            rows={2}
                            value={notes[b.bookingId] || ''}
                            onChange={e => setNotes(n => ({ ...n, [b.bookingId]: e.target.value }))}
                          />
                          <div className="no-status-btns">
                            {STATUSES.filter(s => s !== b.bookingStatus && s !== 'confirmed').map(s => (
                              <button key={s}
                                className={`no-status-btn ${s === 'cancelled' ? 'no-status-cancel' : 'no-status-advance'}`}
                                onClick={() => handleStatusUpdate(b.bookingId, s)}
                                disabled={updating[b.bookingId]}
                              >
                                {STATUS_ICONS[s]} Mark as {s.charAt(0).toUpperCase() + s.slice(1)}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {b.transportNotes && (
                      <div className="no-transport-note">
                        <span>📝 Note sent to farmer:</span> {b.transportNotes}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
