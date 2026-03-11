import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getNurseries } from '../utils/api';
import { useBooking } from '../context/BookingContext';
import './NurseryListPage.css';

const EMOJI = { tomato: '🍅', brinjal: '🍆', cabbage: '🥬', chilli: '🌶️', cauliflower: '🥦' };
const STATIC = {
  tomato: [
    { _id: '1', name: 'Green Valley Nursery', ownerName: 'Ravi Kumar', phone: '+91 98765 43210', address: '12, Farm Road, Hosur', district: 'Krishnagiri', distanceKm: 3.2, rating: 4.8, reviewCount: 124, isVerified: true, description: 'Family-run nursery, 14+ years experience.', inventory: { pricePerUnit: 4.5, quantity: 5000, minOrderQty: 100, availableNow: true }, transportCosts: { 'local-bus': 32, 'nursery-delivery': 96, 'self-pickup': 0 } },
    { _id: '2', name: 'Surya Agro Seeds', ownerName: 'Meenakshi Sundaram', phone: '+91 97654 32109', address: '45, NH-48 Bypass, Krishnagiri', district: 'Krishnagiri', distanceKm: 7.8, rating: 4.5, reviewCount: 89, isVerified: true, description: 'Hybrid varieties with greenhouse facilities.', inventory: { pricePerUnit: 4.0, quantity: 8000, minOrderQty: 200, availableNow: true }, transportCosts: { 'local-bus': 78, 'nursery-delivery': 234, 'self-pickup': 0 } },
    { _id: '4', name: 'Nature Bloom Nursery', ownerName: 'Saraswathi Devi', phone: '+91 95432 10987', address: '23, Thally Road, Denkanikottai', district: 'Krishnagiri', distanceKm: 18.6, rating: 4.6, reviewCount: 103, isVerified: true, description: 'Organic certified nursery.', inventory: { pricePerUnit: 4.8, quantity: 4000, minOrderQty: 100, availableNow: true }, transportCosts: { 'local-bus': 186, 'nursery-delivery': 558, 'self-pickup': 0 } },
  ],
  brinjal: [
    { _id: '1', name: 'Green Valley Nursery', ownerName: 'Ravi Kumar', phone: '+91 98765 43210', address: '12, Farm Road, Hosur', district: 'Krishnagiri', distanceKm: 3.2, rating: 4.8, reviewCount: 124, isVerified: true, description: 'Family-run nursery.', inventory: { pricePerUnit: 3.5, quantity: 3000, minOrderQty: 100, availableNow: true }, transportCosts: { 'local-bus': 32, 'nursery-delivery': 96, 'self-pickup': 0 } },
    { _id: '3', name: 'Farmers First Nursery', ownerName: 'Annamalai Gounder', phone: '+91 96543 21098', address: '8, Panchayat Road, Bargur', district: 'Krishnagiri', distanceKm: 12.4, rating: 4.2, reviewCount: 56, isVerified: false, description: 'Affordable seedlings.', inventory: { pricePerUnit: 3.2, quantity: 4500, minOrderQty: 200, availableNow: true }, transportCosts: { 'local-bus': 124, 'nursery-delivery': 372, 'self-pickup': 0 } },
  ],
  chilli: [
    { _id: '3', name: 'Farmers First Nursery', ownerName: 'Annamalai Gounder', phone: '+91 96543 21098', address: '8, Panchayat Road, Bargur', district: 'Krishnagiri', distanceKm: 12.4, rating: 4.2, reviewCount: 56, isVerified: false, description: 'Affordable seedlings.', inventory: { pricePerUnit: 4.5, quantity: 6000, minOrderQty: 200, availableNow: true }, transportCosts: { 'local-bus': 124, 'nursery-delivery': 372, 'self-pickup': 0 } },
    { _id: '4', name: 'Nature Bloom Nursery', ownerName: 'Saraswathi Devi', phone: '+91 95432 10987', address: '23, Thally Road, Denkanikottai', district: 'Krishnagiri', distanceKm: 18.6, rating: 4.6, reviewCount: 103, isVerified: true, description: 'Organic certified.', inventory: { pricePerUnit: 5.5, quantity: 3000, minOrderQty: 100, availableNow: true }, transportCosts: { 'local-bus': 186, 'nursery-delivery': 558, 'self-pickup': 0 } },
  ],
  cabbage: [
    { _id: '2', name: 'Surya Agro Seeds', ownerName: 'Meenakshi Sundaram', phone: '+91 97654 32109', address: '45, NH-48 Bypass, Krishnagiri', district: 'Krishnagiri', distanceKm: 7.8, rating: 4.5, reviewCount: 89, isVerified: true, description: 'Hybrid varieties.', inventory: { pricePerUnit: 5.5, quantity: 4000, minOrderQty: 100, availableNow: true }, transportCosts: { 'local-bus': 78, 'nursery-delivery': 234, 'self-pickup': 0 } },
    { _id: '4', name: 'Nature Bloom Nursery', ownerName: 'Saraswathi Devi', phone: '+91 95432 10987', address: '23, Thally Road, Denkanikottai', district: 'Krishnagiri', distanceKm: 18.6, rating: 4.6, reviewCount: 103, isVerified: true, description: 'Organic certified.', inventory: { pricePerUnit: 5.8, quantity: 5000, minOrderQty: 100, availableNow: true }, transportCosts: { 'local-bus': 186, 'nursery-delivery': 558, 'self-pickup': 0 } },
  ],
  cauliflower: [
    { _id: '1', name: 'Green Valley Nursery', ownerName: 'Ravi Kumar', phone: '+91 98765 43210', address: '12, Farm Road, Hosur', district: 'Krishnagiri', distanceKm: 3.2, rating: 4.8, reviewCount: 124, isVerified: true, description: 'Family-run nursery.', inventory: { pricePerUnit: 6.0, quantity: 2000, minOrderQty: 100, availableNow: true }, transportCosts: { 'local-bus': 32, 'nursery-delivery': 96, 'self-pickup': 0 } },
    { _id: '4', name: 'Nature Bloom Nursery', ownerName: 'Saraswathi Devi', phone: '+91 95432 10987', address: '23, Thally Road, Denkanikottai', district: 'Krishnagiri', distanceKm: 18.6, rating: 4.6, reviewCount: 103, isVerified: true, description: 'Organic certified.', inventory: { pricePerUnit: 6.5, quantity: 3500, minOrderQty: 100, availableNow: true }, transportCosts: { 'local-bus': 186, 'nursery-delivery': 558, 'self-pickup': 0 } },
  ],
};

function Stars({ rating }) {
  return <span className="stars">{[1,2,3,4,5].map(i => <span key={i} style={{color: i<=Math.round(rating)?'#f5a623':'#ddd'}}>★</span>)}</span>;
}

export default function NurseryListPage() {
  const { seedlingType, bookingType } = useParams();
  const { updateBooking } = useBooking();
  const navigate = useNavigate();
  const [nurseries, setNurseries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [locationUsed, setLocationUsed] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [farmerCoords, setFarmerCoords] = useState(null);

  const displaySeedling = seedlingType.charAt(0).toUpperCase() + seedlingType.slice(1);

  const fetchNurseries = (lat, lon) => {
    setLoading(true);
    getNurseries(seedlingType, bookingType, lat, lon)
      .then((res) => {
        setNurseries(res.data.data);
        setLocationUsed(res.data.farmerLocationUsed);
      })
      .catch(() => {
        const fallback = STATIC[seedlingType] || [];
        setNurseries(bookingType === 'normal' ? fallback.filter(n => n.inventory.availableNow) : fallback);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    // Try to get GPS on mount
    const saved = localStorage.getItem('sl_coords');
    if (saved) {
      const c = JSON.parse(saved);
      setFarmerCoords(c);
      fetchNurseries(c.latitude, c.longitude);
    } else {
      fetchNurseries(null, null);
    }
  // eslint-disable-next-line
  }, [seedlingType, bookingType]);

  const handleGetGPS = () => {
    if (!navigator.geolocation) return;
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const c = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
        setFarmerCoords(c);
        localStorage.setItem('sl_coords', JSON.stringify(c));
        fetchNurseries(c.latitude, c.longitude);
        setGpsLoading(false);
      },
      () => setGpsLoading(false)
    );
  };

  const handleNurseryClick = (nursery) => {
    updateBooking({ nursery, seedlingType, bookingType });
    navigate(`/nursery/${nursery._id}`);
  };

  return (
    <div className="nlist-page">
      <div className="container">
        <button className="back-btn" onClick={() => navigate(`/booking-type/${seedlingType}`)}>← Back</button>

        <div className="nlist-header animate-fadeUp">
          <div className="nlist-chips">
            <span className="chip chip-green">{EMOJI[seedlingType]} {displaySeedling}</span>
            <span className={`chip ${bookingType === 'pre-season' ? 'chip-sky' : 'chip-amber'}`}>
              {bookingType === 'pre-season' ? '📅 Pre-Season Booking' : '⚡ Normal Booking'}
            </span>
          </div>
          <h1 className="nlist-title">
            {bookingType === 'pre-season' ? 'Nurseries Accepting Advance Orders' : 'Nurseries with Stock Available'}
          </h1>
          <p className="nlist-sub">Sorted by distance — nearest nursery first (lowest transport cost)</p>
        </div>

        {/* GPS banner */}
        <div className={`gps-banner ${locationUsed ? 'gps-active' : 'gps-inactive'}`}>
          <span>{locationUsed ? `📍 Showing real distances from your location (${farmerCoords?.latitude?.toFixed(3)}, ${farmerCoords?.longitude?.toFixed(3)})` : '📍 Enable GPS for accurate distance & cost estimates'}</span>
          {!locationUsed && (
            <button className="gps-btn" onClick={handleGetGPS} disabled={gpsLoading}>
              {gpsLoading ? 'Getting location...' : 'Use My Location'}
            </button>
          )}
        </div>

        {loading ? (
          <div className="spinner"></div>
        ) : nurseries.length === 0 ? (
          <div className="nlist-empty">
            <div className="empty-icon">🏪</div>
            <h3>No nurseries found</h3>
            <p>No nurseries currently {bookingType === 'normal' ? 'have stock available' : 'accept advance orders'} for {displaySeedling} seedlings.</p>
            <button className="btn btn-outline" onClick={() => navigate(`/booking-type/${seedlingType}`)}>Try another booking type</button>
          </div>
        ) : (
          <div className="nlist-grid">
            {nurseries.map((n, idx) => (
              <button key={n._id} className="nursery-card animate-fadeUp" style={{ animationDelay: `${idx * 0.08}s` }} onClick={() => handleNurseryClick(n)}>
                <div className="nc-rank">{idx + 1}</div>
                <div className="nc-body">
                  <div className="nc-top">
                    <div className="nc-avatar">{n.name.charAt(0)}</div>
                    <div className="nc-meta">
                      <div className="nc-name-row">
                        <h3 className="nc-name">{n.name}</h3>
                        {n.isVerified && <span className="verified-badge">✓ Verified</span>}
                        {idx === 0 && <span className="nearest-tag">📍 Nearest</span>}
                      </div>
                      <div className="nc-owner">{n.ownerName}</div>
                      <div className="nc-rating"><Stars rating={n.rating} /><span className="nc-rating-num">{n.rating}</span><span className="nc-reviews">({n.reviewCount})</span></div>
                    </div>
                  </div>
                  <p className="nc-desc">{n.description}</p>
                  <div className="nc-info-row">
                    <span className="nc-info-item">📍 {n.address}, {n.district}</span>
                  </div>
                  {/* Transport cost comparison */}
                  {n.transportCosts && (
                    <div className="nc-transport-costs">
                      <span className="tc-label">Transport options:</span>
                      <span className="tc-item tc-cheapest">🚌 ₹{n.transportCosts['local-bus']}</span>
                      <span className="tc-item">🚚 ₹{n.transportCosts['nursery-delivery']}</span>
                      <span className="tc-item tc-free">🧑‍🌾 Free pickup</span>
                    </div>
                  )}
                  <div className="nc-bottom">
                    <div className="nc-price-block">
                      <span className="nc-price">₹{n.inventory?.pricePerUnit}/seedling</span>
                      {n.inventory?.availableNow && bookingType !== 'pre-season' && <span className="badge badge-green">In Stock</span>}
                    </div>
                    <div className="nc-dist-row">
                      <span className="nc-dist">{locationUsed ? '📍' : '📏'} {n.distanceKm} km away</span>
                    </div>
                  </div>
                </div>
                <div className="nc-cta">View Details & Book →</div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
