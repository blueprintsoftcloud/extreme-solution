const express = require('express');
const router = express.Router();
const Brand = require('../models/Brand');
const { verifyToken, isOwner } = require('../middleware/auth');

// GET /api/brands  — all brands (name only, for dropdown)
router.get('/', verifyToken, async (req, res) => {
  const brands = await Brand.find({ isActive: true }).select('name').sort('name');
  res.json(brands);
});

// GET /api/brands/:name/models  — models for a specific brand
router.get('/:name/models', verifyToken, async (req, res) => {
  const brand = await Brand.findOne({ name: new RegExp(`^${req.params.name}$`, 'i'), isActive: true });
  if (!brand) return res.json([]);
  res.json(brand.models.sort());
});

// GET /api/brands/colours  — static colour list
router.get('/colours/list', verifyToken, (req, res) => {
  res.json([
    'Black', 'White', 'Blue', 'Navy Blue', 'Sky Blue', 'Green', 'Mint Green', 'Olive',
    'Teal', 'Gold', 'Silver', 'Grey', 'Graphite', 'Purple', 'Deep Purple', 'Lavender',
    'Red', 'Coral', 'Orange', 'Pink', 'Rose Gold', 'Champagne', 'Ivory', 'Yellow',
    'Aqua', 'Midnight', 'Starlight', 'Space Grey', 'Titan Black', 'Titan Blue',
    'Titan Natural', 'Desert Gold', 'Mystic Bronze', 'Prism White', 'Prism Black',
  ]);
});

// POST /api/brands  (Owner only) — add new brand
router.post('/', verifyToken, isOwner, async (req, res) => {
  const { name, models } = req.body;
  const brand = await Brand.create({ name, models: models || [] });
  res.status(201).json(brand);
});

// PUT /api/brands/:id/models  (Owner only) — add model to existing brand
router.put('/:id/models', verifyToken, isOwner, async (req, res) => {
  const { model } = req.body;
  const brand = await Brand.findByIdAndUpdate(
    req.params.id,
    { $addToSet: { models: model } },
    { new: true }
  );
  if (!brand) return res.status(404).json({ message: 'Brand not found' });
  res.json(brand);
});

module.exports = router;
