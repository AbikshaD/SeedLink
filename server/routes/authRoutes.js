const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Nursery = require('../models/Nursery');

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' });

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { role, name, email, phone, password, address, district, pincode, location, farmSize, nurseryName, description } = req.body;

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ success: false, message: 'Email already registered' });

    let nurseryId = null;

    if (role === 'nursery') {
      // Create a linked Nursery document
      const nursery = await Nursery.create({
        name: nurseryName || name,
        ownerName: name,
        phone,
        email,
        address: address || '',
        district: district || '',
        state: 'Tamil Nadu',
        pincode: pincode || '',
        location: location || { latitude: 12.7, longitude: 77.8 },
        distanceKm: 0,
        rating: 4.0,
        reviewCount: 0,
        isVerified: false,
        description: description || '',
        inventory: [],
      });
      nurseryId = nursery._id;
    }

    const user = await User.create({
      role, name, email, phone, password,
      address, district, pincode,
      location: location || {},
      farmSize,
      nurseryId,
    });

    const token = signToken(user._id);
    res.status(201).json({
      success: true,
      token,
      user: { _id: user._id, role: user.role, name: user.name, email: user.email, nurseryId },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, message: 'Email and password required' });

    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const token = signToken(user._id);
    res.json({
      success: true,
      token,
      user: { _id: user._id, role: user.role, name: user.name, email: user.email, nurseryId: user.nurseryId },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/auth/me
const { protect } = require('../middleware/auth');
router.get('/me', protect, async (req, res) => {
  res.json({ success: true, user: req.user });
});

module.exports = router;
