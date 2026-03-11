import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useBooking } from '../context/BookingContext';
import './BookingTypePage.css';

const EMOJI = { tomato: '🍅', brinjal: '🍆', cabbage: '🥬', chilli: '🌶️', cauliflower: '🥦' };

export default function BookingTypePage() {
  const { seedlingType } = useParams();
  const { booking, updateBooking } = useBooking();
  const navigate = useNavigate();
  const displayName = seedlingType.charAt(0).toUpperCase() + seedlingType.slice(1);

  const handleSelect = (type) => {
    updateBooking({ bookingType: type });
    navigate(`/nurseries/${seedlingType}/${type}`);
  };

  return (
    <div className="btype-page">
      <div className="container">
        <button className="back-btn" onClick={() => navigate('/')}>← Back</button>

        <div className="btype-header animate-fadeUp">
          <div className="btype-emoji">{EMOJI[seedlingType] || '🌱'}</div>
          <h1 className="btype-title">{displayName} Seedlings</h1>
          <p className="btype-sub">How would you like to book?</p>
        </div>

        <div className="btype-cards">
          {/* Pre-Season */}
          <button className="btype-card animate-fadeUp" style={{ animationDelay: '0.1s' }} onClick={() => handleSelect('pre-season')}>
            <div className="btype-icon-wrap btype-pre">📅</div>
            <div className="btype-card-content">
              <h3>Pre-Season Booking</h3>
              <p>Book in advance for the upcoming season. Secure your seedlings before stock runs out and plan your farm schedule.</p>
              <ul className="btype-perks">
                <li>✓ Best variety selection</li>
                <li>✓ Advance planning</li>
                <li>✓ Priority allocation</li>
                <li>✓ Flexible delivery dates</li>
              </ul>
              <div className="btype-tag tag-pre">Advance Order</div>
            </div>
            <div className="btype-arrow">→</div>
          </button>

          {/* Normal */}
          <button className="btype-card animate-fadeUp" style={{ animationDelay: '0.2s' }} onClick={() => handleSelect('normal')}>
            <div className="btype-icon-wrap btype-now">⚡</div>
            <div className="btype-card-content">
              <h3>Normal Booking</h3>
              <p>Purchase immediately from nurseries with current stock available. Perfect when you need seedlings right away.</p>
              <ul className="btype-perks">
                <li>✓ Immediate availability</li>
                <li>✓ Quick delivery</li>
                <li>✓ Ready stock verified</li>
                <li>✓ No waiting period</li>
              </ul>
              <div className="btype-tag tag-now">Available Now</div>
            </div>
            <div className="btype-arrow">→</div>
          </button>
        </div>

        <div className="btype-info animate-fadeUp" style={{ animationDelay: '0.3s' }}>
          <span>💡</span>
          <span>Pre-season bookings are sorted by distance. Normal bookings show only nurseries with current stock.</span>
        </div>
      </div>
    </div>
  );
}
