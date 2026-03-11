const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  bookingId: { type: String, required: true, unique: true },
  farmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  farmerName: { type: String, required: true },
  farmerPhone: { type: String, required: true },
  farmerAddress: { type: String },
  nurseryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Nursery', required: true },
  nurseryName: { type: String, required: true },
  seedlingType: { type: String, required: true },
  bookingType: { type: String, enum: ['pre-season', 'normal'], required: true },
  quantity: { type: Number, required: true },
  pricePerUnit: { type: Number, required: true },
  totalAmount: { type: Number, required: true },
  deliveryDate: { type: Date },
  transportMethod: { type: String, enum: ['local-bus', 'nursery-delivery', 'self-pickup'], required: true },
  transportCost: { type: Number, default: 0 },
  transportNotes: { type: String },
  paymentMethod: { type: String, enum: ['cod', 'upi'], required: true },
  paymentStatus: { type: String, enum: ['pending', 'paid'], default: 'pending' },
  bookingStatus: {
    type: String,
    enum: ['confirmed', 'processing', 'packed', 'dispatched', 'delivered', 'cancelled'],
    default: 'confirmed',
  },
  upiTransactionId: { type: String },
  notes: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Booking', bookingSchema);
