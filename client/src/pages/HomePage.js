import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSeedlings } from '../utils/api';
import { useBooking } from '../context/BookingContext';
import './HomePage.css';

const SEEDLING_EMOJIS = {
  tomato: '🍅', brinjal: '🍆', cabbage: '🥬', chilli: '🌶️', cauliflower: '🥦',
};
const SEEDLING_COLORS = {
  tomato: '#e74c3c', brinjal: '#8e44ad', cabbage: '#27ae60', chilli: '#e67e22', cauliflower: '#f0c040',
};

// Fallback static data
const STATIC_SEEDLINGS = [
  { type: 'tomato', displayName: 'Tomato', description: 'High-yield hybrid tomato seedlings suitable for all seasons.', growingSeason: 'June - Sept, Oct - Jan', avgDaysToHarvest: 70 },
  { type: 'brinjal', displayName: 'Brinjal', description: 'Disease-resistant brinjal seedlings with excellent shelf life.', growingSeason: 'July - Oct, Nov - Feb', avgDaysToHarvest: 75 },
  { type: 'cabbage', displayName: 'Cabbage', description: 'Cold-tolerant cabbage seedlings ideal for winter farming.', growingSeason: 'October - January', avgDaysToHarvest: 90 },
  { type: 'chilli', displayName: 'Chilli', description: 'High-pungency chilli seedlings with good pest resistance.', growingSeason: 'June - Sept, Jan - Mar', avgDaysToHarvest: 80 },
  { type: 'cauliflower', displayName: 'Cauliflower', description: 'Premium white-curd cauliflower seedlings for winter crops.', growingSeason: 'September - December', avgDaysToHarvest: 85 },
];

export default function HomePage() {
  const [seedlings, setSeedlings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const navigate = useNavigate();
  const { updateBooking } = useBooking();

  useEffect(() => {
    getSeedlings()
      .then((res) => setSeedlings(res.data.data))
      .catch(() => setSeedlings(STATIC_SEEDLINGS))
      .finally(() => setLoading(false));
  }, []);

  const handleSelect = (seedling) => {
    setSelected(seedling.type);
    updateBooking({ seedlingType: seedling.type, seedlingInfo: seedling });
    setTimeout(() => navigate(`/booking-type/${seedling.type}`), 300);
  };

  return (
    <div className="home-page">
      {/* Hero */}
      <section className="hero">
        <div className="hero-bg">
          <div className="hero-blob blob1"></div>
          <div className="hero-blob blob2"></div>
          <div className="hero-dots"></div>
        </div>
        <div className="container hero-content">
          <div className="hero-badge animate-fadeUp">
            <span>🌿</span> Trusted by 2,000+ Farmers Across Tamil Nadu
          </div>
          <h1 className="hero-title animate-fadeUp" style={{ animationDelay: '0.1s' }}>
            Find the Best<br />
            <span className="hero-accent">Seedlings Nearby</span>
          </h1>
          <p className="hero-subtitle animate-fadeUp" style={{ animationDelay: '0.2s' }}>
            Connect with verified local nurseries. Book seedlings in advance or purchase immediately — your harvest starts here.
          </p>
          <div className="hero-stats animate-fadeUp" style={{ animationDelay: '0.3s' }}>
            <div className="stat"><span className="stat-num">50+</span><span className="stat-label">Nurseries</span></div>
            <div className="stat-divider"></div>
            <div className="stat"><span className="stat-num">5</span><span className="stat-label">Crop Types</span></div>
            <div className="stat-divider"></div>
            <div className="stat"><span className="stat-num">2K+</span><span className="stat-label">Happy Farmers</span></div>
          </div>
        </div>
      </section>

      {/* Seedling Selector */}
      <section className="select-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">What are you growing?</h2>
            <p className="section-sub">Select the seedling type to find nearby nurseries</p>
          </div>

          {loading ? (
            <div className="spinner"></div>
          ) : (
            <div className="seedling-grid">
              {seedlings.map((s, idx) => (
                <button
                  key={s.type}
                  className={`seedling-card ${selected === s.type ? 'selected' : ''}`}
                  onClick={() => handleSelect(s)}
                  style={{ animationDelay: `${idx * 0.08}s`, '--card-color': SEEDLING_COLORS[s.type] }}
                >
                  <div className="seedling-emoji">{SEEDLING_EMOJIS[s.type] || '🌱'}</div>
                  <h3 className="seedling-name">{s.displayName}</h3>
                  <p className="seedling-desc">{s.description}</p>
                  <div className="seedling-meta">
                    <span>🗓 {s.growingSeason}</span>
                    <span>⏱ ~{s.avgDaysToHarvest} days</span>
                  </div>
                  <div className="seedling-arrow">→</div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Features */}
      <section className="features-section" id="about">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Why SeedLink?</h2>
          </div>
          <div className="features-grid">
            {[
              { icon: '📍', title: 'Nearest First', desc: 'Nurseries sorted by proximity to reduce your travel time and cost.' },
              { icon: '📅', title: 'Pre-Season Booking', desc: 'Plan ahead and secure your seedlings before the season begins.' },
              { icon: '✅', title: 'Verified Nurseries', desc: 'All nurseries are verified for quality and reliability.' },
              { icon: '🚚', title: 'Flexible Delivery', desc: 'Choose from local bus transport, nursery delivery, or self-pickup.' },
            ].map((f) => (
              <div className="feature-card" key={f.title}>
                <div className="feature-icon">{f.icon}</div>
                <h4 className="feature-title">{f.title}</h4>
                <p className="feature-desc">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <div className="footer-brand">🌱 SeedLink</div>
          <p className="footer-tagline">Connecting Tamil Nadu Farmers with the Best Nurseries</p>
          <p className="footer-copy">© 2024 SeedLink. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
