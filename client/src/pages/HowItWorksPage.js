import React from 'react';
import { useNavigate } from 'react-router-dom';
import './HowItWorksPage.css';

const STEPS = [
  { n: '01', icon: '🌱', title: 'Select Seedling', desc: 'Browse 5 crop types on the home page — tomato, brinjal, cabbage, chilli, or cauliflower. Click the one you want.' },
  { n: '02', icon: '📅', title: 'Choose Booking Type', desc: 'Pick Pre-Season Booking to reserve in advance, or Normal Booking to buy from nurseries with ready stock.' },
  { n: '03', icon: '📍', title: 'Find Nearby Nurseries', desc: 'View verified nurseries near you, sorted by distance. Pre-season shows all nurseries; normal only shows those with stock.' },
  { n: '04', icon: '🏪', title: 'Select a Nursery', desc: "Click any nursery to see full details — pricing, availability, owner contact, and ratings from other farmers." },
  { n: '05', icon: '📋', title: 'Fill in Order Details', desc: 'Enter your name, phone, quantity of seedlings, and — for pre-season — your preferred delivery date.' },
  { n: '06', icon: '🚚', title: 'Choose Transport', desc: 'Select local bus transport (cheapest), nursery delivery (convenient), or self-pickup (free) based on your preference.' },
  { n: '07', icon: '💳', title: 'Make Payment', desc: 'Pay Cash on Delivery or use UPI (GPay, PhonePe, Paytm). Secure and flexible options for every farmer.' },
  { n: '08', icon: '✅', title: 'Confirmation', desc: "Your booking is confirmed with a unique ID and expected delivery date. You'll receive a call from the nursery soon!" },
];

export default function HowItWorksPage() {
  const navigate = useNavigate();
  return (
    <div className="hiw-page">
      <div className="container">
        <div className="hiw-hero animate-fadeUp">
          <h1 className="hiw-title">How SeedLink Works</h1>
          <p className="hiw-sub">From selecting your crop to receiving your seedlings — 8 simple steps.</p>
        </div>
        <div className="hiw-steps">
          {STEPS.map((s, i) => (
            <div className="hiw-step animate-fadeUp" key={s.n} style={{ animationDelay: `${i * 0.07}s` }}>
              <div className="hiw-step-num">{s.n}</div>
              <div className="hiw-step-icon">{s.icon}</div>
              <div className="hiw-step-content">
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="hiw-cta animate-fadeUp">
          <h2>Ready to find your seedlings?</h2>
          <button className="btn btn-primary btn-lg" onClick={() => navigate('/')}>Get Started →</button>
        </div>
      </div>
    </div>
  );
}
