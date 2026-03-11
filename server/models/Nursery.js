const mongoose = require('mongoose');

const nurserySchema = new mongoose.Schema({
  name: { type: String, required: true },
  ownerName: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String },
  address: { type: String, required: true },
  district: { type: String, required: true },
  state: { type: String, required: true },
  pincode: { type: String },
  location: {
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
  },
  distanceKm: { type: Number }, // from farmer's reference point
  rating: { type: Number, default: 4.0, min: 1, max: 5 },
  reviewCount: { type: Number, default: 0 },
  image: { type: String, default: '' },
  isVerified: { type: Boolean, default: false },
  establishedYear: { type: Number },
  description: { type: String },
  inventory: [
    {
      seedlingType: { type: String, required: true },
      availableNow: { type: Boolean, default: false },
      preSeason: { type: Boolean, default: true },
      quantity: { type: Number, default: 0 },
      pricePerUnit: { type: Number, required: true },
      minOrderQty: { type: Number, default: 50 },
      maxOrderQty: { type: Number, default: 10000 },
      unit: { type: String, default: 'seedlings' },
    },
  ],
}, { timestamps: true });

module.exports = mongoose.model('Nursery', nurserySchema);
