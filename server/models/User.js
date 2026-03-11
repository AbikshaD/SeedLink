const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  role: { type: String, enum: ['farmer', 'nursery'], required: true },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  phone: { type: String, required: true },
  password: { type: String, required: true },
  address: { type: String },
  district: { type: String },
  state: { type: String, default: 'Tamil Nadu' },
  pincode: { type: String },
  location: {
    latitude: { type: Number },
    longitude: { type: Number },
  },
  // Farmer-specific
  farmSize: { type: String }, // in acres
  // Nursery-specific
  nurseryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Nursery' },
  isApproved: { type: Boolean, default: true },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.matchPassword = async function (entered) {
  return await bcrypt.compare(entered, this.password);
};

module.exports = mongoose.model('User', userSchema);
