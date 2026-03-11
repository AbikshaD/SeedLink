import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getNursery, updateNurseryInventory } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import './NurseryInventory.css';

const SEEDLING_TYPES = [
  { type: 'tomato', label: 'Tomato', emoji: '🍅' },
  { type: 'brinjal', label: 'Brinjal', emoji: '🍆' },
  { type: 'cabbage', label: 'Cabbage', emoji: '🥬' },
  { type: 'chilli', label: 'Chilli', emoji: '🌶️' },
  { type: 'cauliflower', label: 'Cauliflower', emoji: '🥦' },
];

const DEFAULT_ITEM = (type) => ({
  seedlingType: type, availableNow: false, preSeason: true,
  quantity: 0, pricePerUnit: 4.0, minOrderQty: 100, maxOrderQty: 5000, unit: 'seedlings',
});

export default function NurseryInventory() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!user?.nurseryId) return;
    getNursery(user.nurseryId)
      .then(res => {
        const inv = res.data.data.inventory || [];
        // Ensure all 5 types are present
        const merged = SEEDLING_TYPES.map(st => {
          const existing = inv.find(i => i.seedlingType === st.type);
          return existing ? { ...existing } : DEFAULT_ITEM(st.type);
        });
        setInventory(merged);
      })
      .catch(() => setInventory(SEEDLING_TYPES.map(st => DEFAULT_ITEM(st.type))))
      .finally(() => setLoading(false));
  }, [user]);

  const updateItem = (type, field, value) => {
    setInventory(inv => inv.map(i => i.seedlingType === type ? { ...i, [field]: value } : i));
    setSaved(false);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateNurseryInventory(user.nurseryId, inventory);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      alert('Failed to save. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="spinner" style={{ marginTop: 80 }}></div>;

  return (
    <div className="ni-page">
      <div className="container">
        <div className="ni-header animate-fadeUp">
          <button className="back-btn" onClick={() => navigate('/nursery-dashboard')}>← Dashboard</button>
          <div className="ni-title-row">
            <h1 className="ni-title">Inventory Management</h1>
            <div className="ni-save-row">
              {saved && <span className="ni-saved">✓ Saved!</span>}
              <button className="btn btn-primary btn-lg" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving...' : '💾 Save Changes'}
              </button>
            </div>
          </div>
          <p className="ni-sub">Set availability, stock quantity, and pricing for each seedling type. Farmers will see these prices and your nursery will be shown to them sorted by distance.</p>
        </div>

        <div className="ni-cards animate-fadeUp" style={{ animationDelay: '0.1s' }}>
          {inventory.map((item) => {
            const st = SEEDLING_TYPES.find(s => s.type === item.seedlingType);
            return (
              <div className={`ni-card card ${item.availableNow ? 'ni-card-active' : ''}`} key={item.seedlingType}>
                <div className="ni-card-header">
                  <div className="ni-card-emoji">{st?.emoji}</div>
                  <div className="ni-card-title-block">
                    <h3 className="ni-card-name">{st?.label}</h3>
                    <div className="ni-card-status">
                      {item.availableNow ? <span className="badge badge-green">In Stock</span> : <span className="badge badge-amber">Out of Stock</span>}
                      {item.preSeason && <span className="badge badge-sky">Pre-Season</span>}
                    </div>
                  </div>
                </div>

                <div className="ni-toggles">
                  <label className="ni-toggle-label">
                    <div className={`ni-toggle ${item.availableNow ? 'on' : 'off'}`} onClick={() => updateItem(item.seedlingType, 'availableNow', !item.availableNow)}>
                      <div className="ni-toggle-knob"></div>
                    </div>
                    <span>Available Now (Normal Booking)</span>
                  </label>
                  <label className="ni-toggle-label">
                    <div className={`ni-toggle ${item.preSeason ? 'on' : 'off'}`} onClick={() => updateItem(item.seedlingType, 'preSeason', !item.preSeason)}>
                      <div className="ni-toggle-knob"></div>
                    </div>
                    <span>Accept Pre-Season Bookings</span>
                  </label>
                </div>

                <div className="ni-fields">
                  <div className="form-group">
                    <label className="form-label">Price per Seedling (₹)</label>
                    <input className="form-input" type="number" min="0.5" step="0.5"
                      value={item.pricePerUnit}
                      onChange={e => updateItem(item.seedlingType, 'pricePerUnit', parseFloat(e.target.value) || 0)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Available Quantity</label>
                    <input className="form-input" type="number" min="0"
                      value={item.quantity}
                      onChange={e => updateItem(item.seedlingType, 'quantity', parseInt(e.target.value) || 0)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Min Order Qty</label>
                    <input className="form-input" type="number" min="1"
                      value={item.minOrderQty}
                      onChange={e => updateItem(item.seedlingType, 'minOrderQty', parseInt(e.target.value) || 1)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Max Order Qty</label>
                    <input className="form-input" type="number" min="1"
                      value={item.maxOrderQty}
                      onChange={e => updateItem(item.seedlingType, 'maxOrderQty', parseInt(e.target.value) || 1)} />
                  </div>
                </div>

                {item.availableNow && item.quantity > 0 && (
                  <div className="ni-summary">
                    Stock value: <strong>₹{(item.quantity * item.pricePerUnit).toLocaleString()}</strong>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="ni-save-bottom animate-fadeUp">
          {saved && <span className="ni-saved">✓ All changes saved!</span>}
          <button className="btn btn-primary btn-lg" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : '💾 Save All Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}
