import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useBooking } from '../context/BookingContext';
import './NurseryDetailPage.css';

const EMOJI = { tomato: '🍅', brinjal: '🍆', cabbage: '🥬', chilli: '🌶️', cauliflower: '🥦' };

function Stars({ rating }) {
  return (
    <span className="stars">
      {[1,2,3,4,5].map(i => (
        <span key={i} style={{ color: i <= Math.round(rating) ? '#f5a623' : '#ddd' }}>★</span>
      ))}
    </span>
  );
}

export default function NurseryDetailPage() {
  const { booking } = useBooking();
  const navigate = useNavigate();
  const { nursery, seedlingType, bookingType } = booking;

  if (!nursery) {
    navigate('/');
    return null;
  }

  const inv = nursery.inventory;
  const displaySeedling = seedlingType ? seedlingType.charAt(0).toUpperCase() + seedlingType.slice(1) : '';

  return (
    <div className="ndetail-page">
      <div className="container">
        <button className="back-btn" onClick={() => navigate(-1)}>← Back to Nurseries</button>

        {/* Nursery header */}
        <div className="nd-hero animate-fadeUp">
          <div className="nd-avatar">{nursery.name.charAt(0)}</div>
          <div className="nd-hero-content">
            <div className="nd-name-row">
              <h1 className="nd-name">{nursery.name}</h1>
              {nursery.isVerified && <span className="verified-badge-lg">✓ Verified Nursery</span>}
            </div>
            <p className="nd-owner">Owner: {nursery.ownerName}</p>
            <div className="nd-rating-row">
              <Stars rating={nursery.rating} />
              <span className="nd-rating-num">{nursery.rating}</span>
              <span className="nd-reviews">({nursery.reviewCount} reviews)</span>
            </div>
            <p className="nd-desc">{nursery.description}</p>
          </div>
        </div>

        <div className="nd-grid animate-fadeUp" style={{ animationDelay: '0.1s' }}>
          {/* Info card */}
          <div className="nd-info-card card">
            <h3 className="nd-card-title">Nursery Details</h3>
            <div className="nd-info-list">
              <div className="nd-info-row"><span className="nd-info-label">📍 Address</span><span>{nursery.address}, {nursery.district}</span></div>
              <div className="nd-info-row"><span className="nd-info-label">📞 Phone</span><span>{nursery.phone}</span></div>
              {nursery.email && <div className="nd-info-row"><span className="nd-info-label">✉️ Email</span><span>{nursery.email}</span></div>}
              <div className="nd-info-row"><span className="nd-info-label">📏 Distance</span><span>{nursery.distanceKm} km from you</span></div>
              {nursery.establishedYear && <div className="nd-info-row"><span className="nd-info-label">🏛 Since</span><span>{nursery.establishedYear}</span></div>}
            </div>
          </div>

          {/* Seedling availability */}
          <div className="nd-stock-card card">
            <h3 className="nd-card-title">
              {EMOJI[seedlingType]} {displaySeedling} Seedlings
              <span className={`stock-badge ${inv?.availableNow ? 'stock-in' : 'stock-pre'}`}>
                {inv?.availableNow ? 'In Stock' : 'Pre-Season Only'}
              </span>
            </h3>
            <div className="nd-price-big">₹{inv?.pricePerUnit}<span>/seedling</span></div>

            <div className="nd-stock-details">
              {inv?.availableNow && (
                <div className="nd-stock-row">
                  <span>Available Quantity</span>
                  <strong>{inv?.quantity?.toLocaleString()} seedlings</strong>
                </div>
              )}
              <div className="nd-stock-row">
                <span>Minimum Order</span>
                <strong>{inv?.minOrderQty} seedlings</strong>
              </div>
              {inv?.maxOrderQty && (
                <div className="nd-stock-row">
                  <span>Maximum Order</span>
                  <strong>{inv?.maxOrderQty?.toLocaleString()} seedlings</strong>
                </div>
              )}
              <div className="nd-stock-row">
                <span>Booking Type</span>
                <strong className={bookingType === 'pre-season' ? 'text-sky' : 'text-amber'}>
                  {bookingType === 'pre-season' ? '📅 Pre-Season' : '⚡ Normal Booking'}
                </strong>
              </div>
            </div>

            <div className="nd-booking-type-info">
              {bookingType === 'pre-season' ? (
                <p>📅 This is a <strong>pre-season booking</strong>. You'll specify the quantity and delivery date in the next step.</p>
              ) : (
                <p>⚡ <strong>Stock is ready now.</strong> Proceed to book and get your seedlings soon.</p>
              )}
            </div>

            <button className="btn btn-primary btn-full btn-lg" onClick={() => navigate('/book')}>
              Proceed to Book →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
