const express = require('express');
const router = express.Router();
const Lookup = require('../models/Lookup');
const { verifyToken, isOwner } = require('../middleware/auth');

// GET /api/lookups/:type  — get values for a type (complaint | accessory)
router.get('/:type', verifyToken, async (req, res) => {
  const lookup = await Lookup.findOne({ type: req.params.type });
  res.json(lookup?.values || []);
});

// POST /api/lookups/:type/add  (Owner only) — add a new value
router.post('/:type/add', verifyToken, isOwner, async (req, res) => {
  const { value } = req.body;
  if (!value) return res.status(400).json({ message: 'Value required' });

  const lookup = await Lookup.findOneAndUpdate(
    { type: req.params.type },
    { $addToSet: { values: value.trim() } },
    { new: true, upsert: true }
  );
  res.json(lookup.values);
});

module.exports = router;
