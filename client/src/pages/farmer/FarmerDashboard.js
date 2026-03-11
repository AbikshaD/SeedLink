import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getMyBookings } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import './FarmerDashboard.css';

const STATUS_COLORS = {
  confirmed: { bg: '#e8f5ee', color: '#1a6b2f' },
  processing: { bg: '#e0f3fb', color: '#0d5f85' },
  packed: { bg: '#fef3d7', color: '#8a5a00' },
  dispatched: { bg: '#f0e6ff', color: '#5a0d85' },
  delivered: { bg: '#e8f5ee', color: '#0d4a1f' },
  cancelled: { bg: '#fde8e8', color: '#8a1b1b' },
};

const STATUS_ICONS = {
  confirmed: '✓', processing: '⚙️', packed: '📦',
  dispatched: '🚚', delivered: '✅', cancelled: '✗',
};

const TRANSPORT_LABELS = {
  'local-bus': '🚌 Local Bus', 'nursery-delivery': '🚚 Nursery Delivery', 'self-pickup': '🧑‍🌾 Self Pickup',
};

export default function FarmerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    getMyBookings()
      .then(res => setBookings(res.data.data))
      .catch(() => setBookings([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'all' ? bookings : bookings.filter(b => b.bookingStatus === filter);

  const stats = {
    total: bookings.length,
    active: bookings.filter(b => !['delivered', 'cancelled'].includes(b.bookingStatus)).length,
    delivered: bookings.filter(b => b.bookingStatus === 'delivered').length,
    totalSpent: bookings.filter(b => b.bookingStatus !== 'cancelled').reduce((s, b) => s + b.totalAmount, 0),
  };

  return (
    <div className="fd-page">
      <div className="container">
        <div className="fd-header animate-fadeUp">
          <div>
            <h1 className="fd-title">My Dashboard</h1>
            <p className="fd-sub">Welcome back, <strong>{user?.name}</strong> 🧑‍🌾</p>
          </div>
          <button className="btn btn-primary" onClick={() => navigate('/')}>+ New Booking</button>
        </div>

        {/* Stats */}
        <div className="fd-stats animate-fadeUp" style={{ animationDelay: '0.1s' }}>
          <div className="fd-stat-card">
            <div className="fd-stat-icon">📋</div>
            <div className="fd-stat-num">{stats.total}</div>
            <div className="fd-stat-label">Total Bookings</div>
          </div>
          <div className="fd-stat-card">
            <div className="fd-stat-icon">🔄</div>
            <div className="fd-stat-num">{stats.active}</div>
            <div className="fd-stat-label">Active Orders</div>
          </div>
          <div className="fd-stat-card">
            <div className="fd-stat-icon">✅</div>
            <div className="fd-stat-num">{stats.delivered}</div>
            <div className="fd-stat-label">Delivered</div>
          </div>
          <div className="fd-stat-card">
            <div className="fd-stat-icon">💰</div>
            <div className="fd-stat-num">₹{stats.totalSpent.toLocaleString()}</div>
            <div className="fd-stat-label">Total Spent</div>
          </div>
        </div>

        {/* Filter tabs */}
        <div className="fd-filters animate-fadeUp" style={{ animationDelay: '0.15s' }}>
          {['all', 'confirmed', 'processing', 'packed', 'dispatched', 'delivered', 'cancelled'].map(f => (
            <button key={f} className={`fd-filter-btn ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
              {f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {loading ? <div className="spinner"></div> : filtered.length === 0 ? (
          <div className="fd-empty">
            <div style={{ fontSize: 48 }}>🌱</div>
            <h3>{filter === 'all' ? 'No bookings yet' : `No ${filter} orders`}</h3>
            {filter === 'all' && <button className="btn btn-primary" onClick={() => navigate('/')}>Browse Nurseries</button>}
          </div>
        ) : (
          <div className="fd-bookings animate-fadeUp" style={{ animationDelay: '0.2s' }}>
            {filtered.map((b) => {
              const sc = STATUS_COLORS[b.bookingStatus] || STATUS_COLORS.confirmed;
              return (
                <div className="fd-booking-card card" key={b._id}>
                  <div className="fbc-header">
                    <div>
                      <div className="fbc-id">{b.bookingId}</div>
                      <div className="fbc-nursery">{b.nurseryName}</div>
                    </div>
                    <span className="fbc-status" style={{ background: sc.bg, color: sc.color }}>
                      {STATUS_ICONS[b.bookingStatus]} {b.bookingStatus.charAt(0).toUpperCase() + b.bookingStatus.slice(1)}
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div className="fbc-progress">
                    {['confirmed', 'processing', 'packed', 'dispatched', 'delivered'].map((s, i) => {
                      const statuses = ['confirmed', 'processing', 'packed', 'dispatched', 'delivered'];
                      const cur = statuses.indexOf(b.bookingStatus);
                      const isCancelled = b.bookingStatus === 'cancelled';
                      return (
                        <React.Fragment key={s}>
                          <div className={`fp-step ${!isCancelled && cur >= i ? 'fp-done' : ''} ${!isCancelled && cur === i ? 'fp-current' : ''}`}>
                            <div className="fp-dot"></div>
                            <div className="fp-label">{STATUS_ICONS[s]}</div>
                          </div>
                          {i < 4 && <div className={`fp-line ${!isCancelled && cur > i ? 'fp-done' : ''}`}></div>}
                        </React.Fragment>
                      );
                    })}
                  </div>

                  <div className="fbc-details">
                    <div className="fbc-detail"><span>Seedling</span><strong>{b.seedlingType.charAt(0).toUpperCase() + b.seedlingType.slice(1)}</strong></div>
                    <div className="fbc-detail"><span>Quantity</span><strong>{Number(b.quantity).toLocaleString()}</strong></div>
                    <div className="fbc-detail"><span>Transport</span><strong>{TRANSPORT_LABELS[b.transportMethod]}</strong></div>
                    <div className="fbc-detail"><span>Total</span><strong className="fbc-total">₹{b.totalAmount.toLocaleString()}</strong></div>
                    {b.deliveryDate && <div className="fbc-detail"><span>Delivery Date</span><strong>{new Date(b.deliveryDate).toLocaleDateString('en-IN')}</strong></div>}
                    {b.transportNotes && <div className="fbc-detail fbc-notes"><span>Nursery Note</span><strong>{b.transportNotes}</strong></div>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
