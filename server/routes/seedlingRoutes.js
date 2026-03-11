const express = require('express');
const router = express.Router();
const Seedling = require('../models/Seedling');

// GET all seedling types
router.get('/', async (req, res) => {
  try {
    const seedlings = await Seedling.find();
    res.json({ success: true, data: seedlings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET single seedling by type
router.get('/:type', async (req, res) => {
  try {
    const seedling = await Seedling.findOne({ type: req.params.type });
    if (!seedling) return res.status(404).json({ success: false, message: 'Seedling type not found' });
    res.json({ success: true, data: seedling });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
