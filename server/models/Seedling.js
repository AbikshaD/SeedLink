const mongoose = require('mongoose');

const seedlingSchema = new mongoose.Schema({
  type: { type: String, required: true, unique: true },
  displayName: { type: String, required: true },
  description: { type: String },
  icon: { type: String },
  growingSeason: { type: String },
  avgDaysToHarvest: { type: Number },
  tipForFarmers: { type: String },
  imageUrl: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Seedling', seedlingSchema);
