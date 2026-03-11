import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerUser } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import './auth.css';

export default function RegisterPage() {
  const [role, setRole] = useState('farmer');
  const [form, setForm] = useState({
    name: '', email: '', phone: '', password: '', confirmPassword: '',
    address: '', district: '', pincode: '', farmSize: '',
    nurseryName: '', description: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [useGPS, setUseGPS] = useState(false);
  const [coords, setCoords] = useState(null);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const getLocation = () => {
    if (!navigator.geolocation) { alert('Geolocation not supported'); return; }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
        setUseGPS(true);
        alert(`Location captured: ${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`);
      },
      () => alert('Could not get location')
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) { setError('Passwords do not match'); return; }
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      const payload = { role, ...form };
      if (coords) payload.location = coords;
      delete payload.confirmPassword;
      const res = await registerUser(payload);
      login(res.data.token, res.data.user);
      if (role === 'nursery') navigate('/nursery-dashboard');
      else navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: 540 }}>
        <div className="auth-logo">🌱</div>
        <h1 className="auth-title">Join SeedLink</h1>
        <p className="auth-sub">Create your account to get started</p>

        <div className="role-tabs">
          <button type="button" className={`role-tab ${role === 'farmer' ? 'active' : ''}`} onClick={() => setRole('farmer')}>
            <span className="role-tab-icon">🧑‍🌾</span>
            <span className="role-tab-label">Farmer</span>
            <span className="role-tab-desc">Buy seedlings</span>
          </button>
          <button type="button" className={`role-tab ${role === 'nursery' ? 'active' : ''}`} onClick={() => setRole('nursery')}>
            <span className="role-tab-icon">🏪</span>
            <span className="role-tab-label">Nursery</span>
            <span className="role-tab-desc">Sell & manage orders</span>
          </button>
        </div>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">{role === 'nursery' ? 'Owner Name' : 'Full Name'} *</label>
            <input className="form-input" name="name" placeholder="Your full name"
              value={form.name} onChange={handleChange} required />
          </div>

          {role === 'nursery' && (
            <div className="form-group">
              <label className="form-label">Nursery Name *</label>
              <input className="form-input" name="nurseryName" placeholder="Your nursery's name"
                value={form.nurseryName} onChange={handleChange} required />
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Email *</label>
              <input className="form-input" name="email" type="email" placeholder="you@example.com"
                value={form.email} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label className="form-label">Phone *</label>
              <input className="form-input" name="phone" placeholder="+91 XXXXX XXXXX"
                value={form.phone} onChange={handleChange} required />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Address</label>
            <input className="form-input" name="address" placeholder="Village / Street"
              value={form.address} onChange={handleChange} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">District</label>
              <input className="form-input" name="district" placeholder="District"
                value={form.district} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label className="form-label">Pincode</label>
              <input className="form-input" name="pincode" placeholder="6-digit code"
                value={form.pincode} onChange={handleChange} />
            </div>
          </div>

          {role === 'farmer' && (
            <div className="form-group">
              <label className="form-label">Farm Size (Acres)</label>
              <input className="form-input" name="farmSize" placeholder="e.g. 2.5"
                value={form.farmSize} onChange={handleChange} />
            </div>
          )}

          {role === 'nursery' && (
            <div className="form-group">
              <label className="form-label">Nursery Description</label>
              <input className="form-input" name="description" placeholder="Brief description"
                value={form.description} onChange={handleChange} />
            </div>
          )}

          {/* GPS Location */}
          <div className="form-group">
            <label className="form-label">Your Location (for distance sorting)</label>
            <button type="button" className={`btn ${useGPS ? 'btn-primary' : 'btn-outline'} btn-full`}
              onClick={getLocation} style={{ fontSize: 14 }}>
              {useGPS ? `✓ Location Captured (${coords?.latitude?.toFixed(3)}, ${coords?.longitude?.toFixed(3)})` : '📍 Use My Current Location (GPS)'}
            </button>
            <span className="form-hint">Helps show nearest nurseries first to reduce your transport cost</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Password *</label>
              <input className="form-input" name="password" type="password" placeholder="Min 6 chars"
                value={form.password} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label className="form-label">Confirm Password *</label>
              <input className="form-input" name="confirmPassword" type="password" placeholder="Repeat password"
                value={form.confirmPassword} onChange={handleChange} required />
            </div>
          </div>

          <button className="btn btn-primary btn-full btn-lg" type="submit" disabled={loading}>
            {loading ? 'Creating Account...' : `Register as ${role === 'nursery' ? 'Nursery' : 'Farmer'} →`}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account? <Link to="/login">Login here</Link>
        </div>
      </div>
    </div>
  );
}
