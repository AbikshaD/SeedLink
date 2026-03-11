const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const { v4: uuidv4 } = require('uuid');
const { protect, authorize } = require('../middleware/auth');

// POST /api/bookings — farmer creates booking
router.post('/', protect, authorize('farmer'), async (req, res) => {
  try {
    const {
      nurseryId, nurseryName, seedlingType, bookingType,
      quantity, pricePerUnit, deliveryDate,
      transportMethod, transportCost, paymentMethod, upiTransactionId, notes,
    } = req.body;

    const totalAmount = quantity * pricePerUnit + (transportCost || 0);
    const bookingId = 'SL-' + uuidv4().substring(0, 8).toUpperCase();

    const booking = await Booking.create({
      bookingId, farmerId: req.user._id,
      farmerName: req.user.name, farmerPhone: req.user.phone,
      farmerAddress: req.user.address || '',
      nurseryId, nurseryName, seedlingType, bookingType,
      quantity, pricePerUnit, totalAmount, deliveryDate,
      transportMethod, transportCost: transportCost || 0,
      paymentMethod, upiTransactionId, notes,
    });

    res.status(201).json({ success: true, data: booking });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/bookings/my — farmer sees own bookings
router.get('/my', protect, authorize('farmer'), async (req, res) => {
  try {
    const bookings = await Booking.find({ farmerId: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, data: bookings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/bookings/nursery/:nurseryId — nursery sees its orders
router.get('/nursery/:nurseryId', protect, authorize('nursery'), async (req, res) => {
  try {
    if (String(req.user.nurseryId) !== req.params.nurseryId)
      return res.status(403).json({ success: false, message: 'Not your nursery' });
    const bookings = await Booking.find({ nurseryId: req.params.nurseryId }).sort({ createdAt: -1 });
    res.json({ success: true, data: bookings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH /api/bookings/:bookingId/status — nursery updates order status
router.patch('/:bookingId/status', protect, authorize('nursery'), async (req, res) => {
  try {
    const booking = await Booking.findOne({ bookingId: req.params.bookingId });
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    if (String(booking.nurseryId) !== String(req.user.nurseryId))
      return res.status(403).json({ success: false, message: 'Not your order' });
    booking.bookingStatus = req.body.bookingStatus;
    if (req.body.transportNotes) booking.transportNotes = req.body.transportNotes;
    await booking.save();
    res.json({ success: true, data: booking });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/bookings/:bookingId
router.get('/:bookingId', protect, async (req, res) => {
  try {
    const booking = await Booking.findOne({ bookingId: req.params.bookingId });
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    res.json({ success: true, data: booking });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
