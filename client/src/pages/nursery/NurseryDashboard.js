import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getNurseryBookings, getNursery } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import './NurseryDashboard.css';

export default function NurseryDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [nursery, setNursery] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.nurseryId) return;
    Promise.all([
      getNurseryBookings(user.nurseryId),
      getNursery(user.nurseryId),
    ])
      .then(([bRes, nRes]) => {
        setBookings(bRes.data.data);
        setNursery(nRes.data.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  const stats = {
    total: bookings.length,
    pending: bookings.filter(b => ['confirmed', 'processing'].includes(b.bookingStatus)).length,
    dispatched: bookings.filter(b => b.bookingStatus === 'dispatched').length,
    delivered: bookings.filter(b => b.bookingStatus === 'delivered').length,
    revenue: bookings.filter(b => b.bookingStatus !== 'cancelled').reduce((s, b) => s + b.totalAmount, 0),
  };

  return (
    <div className="nd2-page">
      <div className="container">
        <div className="nd2-header animate-fadeUp">
          <div>
            <h1 className="nd2-title">Nursery Dashboard</h1>
            <p className="nd2-sub">{nursery?.name || user?.name} 🏪</p>
          </div>
        </div>

        {/* Stats */}
        <div className="nd2-stats animate-fadeUp" style={{ animationDelay: '0.1s' }}>
          {[
            { icon: '📋', num: stats.total, label: 'Total Orders' },
            { icon: '⏳', num: stats.pending, label: 'Pending' },
            { icon: '🚚', num: stats.dispatched, label: 'Dispatched' },
            { icon: '✅', num: stats.delivered, label: 'Delivered' },
            { icon: '💰', num: `₹${stats.revenue.toLocaleString()}`, label: 'Revenue' },
          ].map(s => (
            <div className="nd2-stat-card" key={s.label}>
              <div className="nd2-stat-icon">{s.icon}</div>
              <div className="nd2-stat-num">{s.num}</div>
              <div className="nd2-stat-label">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Quick nav */}
        <div className="nd2-nav animate-fadeUp" style={{ animationDelay: '0.15s' }}>
          <button className="nd2-nav-card" onClick={() => navigate('/nursery-orders')}>
            <span className="nd2-nav-icon">📦</span>
            <span className="nd2-nav-label">Manage Orders</span>
            <span className="nd2-nav-sub">View & update order status</span>
          </button>
          <button className="nd2-nav-card" onClick={() => navigate('/nursery-inventory')}>
            <span className="nd2-nav-icon">🌱</span>
            <span className="nd2-nav-label">Inventory</span>
            <span className="nd2-nav-sub">Set stock & pricing</span>
          </button>
        </div>

        {/* Recent orders */}
        <div className="nd2-recent animate-fadeUp" style={{ animationDelay: '0.2s' }}>
          <div className="nd2-section-header">
            <h2 className="nd2-section-title">Recent Orders</h2>
            <button className="btn btn-outline" style={{ fontSize: 13, padding: '6px 14px' }} onClick={() => navigate('/nursery-orders')}>View All</button>
          </div>
          {loading ? <div className="spinner"></div> : bookings.slice(0, 5).length === 0 ? (
            <div className="nd2-empty">No orders yet. Share your nursery profile to get started.</div>
          ) : bookings.slice(0, 5).map(b => (
            <div className="nd2-order-row" key={b._id}>
              <div className="nd2-order-left">
                <div className="nd2-order-id">{b.bookingId}</div>
                <div className="nd2-order-farmer">{b.farmerName} · {b.farmerPhone}</div>
              </div>
              <div className="nd2-order-center">
                <span>{b.seedlingType} × {Number(b.quantity).toLocaleString()}</span>
                <span className="nd2-order-transport">{b.transportMethod === 'local-bus' ? '🚌' : b.transportMethod === 'nursery-delivery' ? '🚚' : '🧑‍🌾'} {b.transportMethod.replace('-', ' ')}</span>
              </div>
              <div className="nd2-order-right">
                <div className="nd2-order-amount">₹{b.totalAmount.toLocaleString()}</div>
                <div className={`nd2-order-status st-${b.bookingStatus}`}>{b.bookingStatus}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
