const express = require('express');
const router = express.Router();
const Nursery = require('../models/Nursery');
const { protect, authorize } = require('../middleware/auth');

function haversine(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// GET /api/nurseries?seedlingType=tomato&bookingType=normal&lat=12.7&lon=77.8
router.get('/', async (req, res) => {
  try {
    const { seedlingType, bookingType, lat, lon } = req.query;
    if (!seedlingType) return res.status(400).json({ success: false, message: 'seedlingType required' });

    const farmerLat = parseFloat(lat) || null;
    const farmerLon = parseFloat(lon) || null;

    const nurseries = await Nursery.find({ 'inventory.seedlingType': seedlingType });

    let filtered = nurseries.filter((n) => {
      const inv = n.inventory.find((i) => i.seedlingType === seedlingType);
      if (!inv) return false;
      if (bookingType === 'normal') return inv.availableNow;
      if (bookingType === 'pre-season') return inv.preSeason;
      return true;
    });

    const result = filtered.map((n) => {
      const inv = n.inventory.find((i) => i.seedlingType === seedlingType);
      let distanceKm = n.distanceKm || 999;
      if (farmerLat && farmerLon && n.location && n.location.latitude && n.location.longitude) {
        distanceKm = parseFloat(haversine(farmerLat, farmerLon, n.location.latitude, n.location.longitude).toFixed(1));
      }
      const transportCosts = {
        'local-bus': Math.round(distanceKm * 10),
        'nursery-delivery': Math.round(distanceKm * 30),
        'self-pickup': 0,
      };
      return {
        _id: n._id, name: n.name, ownerName: n.ownerName, phone: n.phone,
        email: n.email, address: n.address, district: n.district, state: n.state,
        location: n.location, distanceKm, rating: n.rating, reviewCount: n.reviewCount,
        isVerified: n.isVerified, establishedYear: n.establishedYear, description: n.description,
        inventory: inv, transportCosts,
      };
    });

    result.sort((a, b) => a.distanceKm - b.distanceKm);
    res.json({ success: true, data: result, farmerLocationUsed: !!(farmerLat && farmerLon) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/nurseries/:id
router.get('/:id', async (req, res) => {
  try {
    const nursery = await Nursery.findById(req.params.id);
    if (!nursery) return res.status(404).json({ success: false, message: 'Nursery not found' });
    res.json({ success: true, data: nursery });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/nurseries/:id/inventory
router.put('/:id/inventory', protect, authorize('nursery'), async (req, res) => {
  try {
    const nursery = await Nursery.findById(req.params.id);
    if (!nursery) return res.status(404).json({ success: false, message: 'Nursery not found' });
    if (String(nursery._id) !== String(req.user.nurseryId))
      return res.status(403).json({ success: false, message: 'Not your nursery' });
    nursery.inventory = req.body.inventory;
    await nursery.save();
    res.json({ success: true, data: nursery });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/nurseries/:id/profile
router.put('/:id/profile', protect, authorize('nursery'), async (req, res) => {
  try {
    const nursery = await Nursery.findById(req.params.id);
    if (!nursery) return res.status(404).json({ success: false, message: 'Nursery not found' });
    if (String(nursery._id) !== String(req.user.nurseryId))
      return res.status(403).json({ success: false, message: 'Not your nursery' });
    const allowed = ['name', 'phone', 'address', 'district', 'pincode', 'description', 'location'];
    allowed.forEach(f => { if (req.body[f] !== undefined) nursery[f] = req.body[f]; });
    await nursery.save();
    res.json({ success: true, data: nursery });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
