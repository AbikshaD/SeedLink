import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBooking } from '../context/BookingContext';
import './ConfirmationPage.css';

const TRANSPORT_LABELS = {
  'local-bus': '🚌 Local Bus Transport',
  'nursery-delivery': '🚚 Nursery Delivery',
  'self-pickup': '🧑‍🌾 Self Pickup',
};
const PAYMENT_LABELS = { cod: '💵 Cash on Delivery', upi: '📱 UPI Payment' };
const EMOJI = { tomato: '🍅', brinjal: '🍆', cabbage: '🥬', chilli: '🌶️', cauliflower: '🥦' };

function getExpectedDelivery(b) {
  if (b.deliveryDate) return new Date(b.deliveryDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  const days = b.transportMethod === 'self-pickup' ? 1 : b.transportMethod === 'nursery-delivery' ? 3 : 5;
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
}

export default function ConfirmationPage() {
  const { booking, resetBooking } = useBooking();
  const navigate = useNavigate();
  const confettiRef = useRef(false);

  const b = booking.confirmedBooking;

  useEffect(() => {
    if (!b) { navigate('/'); return; }
  }, [b, navigate]);

  if (!b) return null;

  const expectedDelivery = getExpectedDelivery(b);
  const totalAmount = b.totalAmount || (b.quantity * b.pricePerUnit + (b.transportCost || 0));
  const seedlingType = b.seedlingType;
  const displaySeedling = seedlingType ? seedlingType.charAt(0).toUpperCase() + seedlingType.slice(1) : '';

  return (
    <div className="conf-page">
      <div className="conf-bg">
        <div className="conf-blob cb1"></div>
        <div className="conf-blob cb2"></div>
      </div>

      <div className="container conf-container">
        {/* Success header */}
        <div className="conf-success animate-scaleIn">
          <div className="conf-check">✓</div>
          <h1 className="conf-heading">Booking Confirmed!</h1>
          <p className="conf-sub">Your {displaySeedling} seedling order has been successfully placed.</p>
          <div className="conf-booking-id">Booking ID: <strong>{b.bookingId}</strong></div>
        </div>

        {/* Delivery callout */}
        <div className="conf-delivery animate-fadeUp" style={{ animationDelay: '0.15s' }}>
          <div className="conf-delivery-icon">🌱</div>
          <div>
            <div className="conf-delivery-label">Expected Delivery / Pickup Date</div>
            <div className="conf-delivery-date">{expectedDelivery}</div>
          </div>
        </div>

        {/* Details grid */}
        <div className="conf-grid animate-fadeUp" style={{ animationDelay: '0.25s' }}>
          <div className="conf-card card">
            <h3 className="conf-card-title">Order Details</h3>
            <div className="conf-rows">
              <div className="conf-row"><span>Nursery</span><strong>{b.nurseryName}</strong></div>
              <div className="conf-row"><span>Seedling</span><strong>{EMOJI[seedlingType]} {displaySeedling}</strong></div>
              <div className="conf-row"><span>Booking Type</span><strong>{b.bookingType === 'pre-season' ? '📅 Pre-Season' : '⚡ Normal'}</strong></div>
              <div className="conf-row"><span>Quantity</span><strong>{Number(b.quantity).toLocaleString()} seedlings</strong></div>
              <div className="conf-row"><span>Price/Seedling</span><strong>₹{b.pricePerUnit}</strong></div>
              <div className="conf-row"><span>Transport</span><strong>{TRANSPORT_LABELS[b.transportMethod]}</strong></div>
              <div className="conf-row"><span>Transport Cost</span><strong>{b.transportCost > 0 ? `₹${b.transportCost}` : 'Free'}</strong></div>
              <div className="conf-row conf-total-row"><span>Total Amount</span><strong>₹{totalAmount.toLocaleString()}</strong></div>
            </div>
          </div>

          <div className="conf-card card">
            <h3 className="conf-card-title">Farmer & Payment</h3>
            <div className="conf-rows">
              <div className="conf-row"><span>Name</span><strong>{b.farmerName}</strong></div>
              <div className="conf-row"><span>Phone</span><strong>{b.farmerPhone}</strong></div>
              {b.farmerAddress && <div className="conf-row"><span>Address</span><strong>{b.farmerAddress}</strong></div>}
              <div className="conf-row"><span>Payment</span><strong>{PAYMENT_LABELS[b.paymentMethod]}</strong></div>
              {b.upiTransactionId && <div className="conf-row"><span>UPI Txn ID</span><strong>{b.upiTransactionId}</strong></div>}
              <div className="conf-row"><span>Status</span><strong className="status-confirmed">✓ Confirmed</strong></div>
            </div>

            <div className="conf-tips">
              <h4>What's Next?</h4>
              <ul>
                {b.bookingType === 'pre-season'
                  ? <><li>✓ Nursery will prepare your seedlings</li><li>✓ You'll receive a call 2 days before delivery</li><li>✓ Keep your farm ready for planting</li></>
                  : <><li>✓ Nursery will pack your order today</li><li>✓ Expect delivery within {b.transportMethod === 'self-pickup' ? '1 day' : b.transportMethod === 'nursery-delivery' ? '2–3 days' : '4–5 days'}</li><li>✓ You'll receive a confirmation call</li></>
                }
              </ul>
            </div>
          </div>
        </div>

        <div className="conf-actions animate-fadeUp" style={{ animationDelay: '0.35s' }}>
          <button className="btn btn-primary btn-lg" onClick={() => { resetBooking(); navigate('/'); }}>
            🌱 Book Another Seedling
          </button>
          <button className="btn btn-outline btn-lg" onClick={() => window.print()}>
            🖨 Print Confirmation
          </button>
        </div>
      </div>
    </div>
  );
}
