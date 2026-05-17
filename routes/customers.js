const express = require('express');
const router = express.Router();
const Customer = require('../models/Customer');
const Job = require('../models/Job');
const { verifyToken } = require('../middleware/auth');

// GET /api/customers?q=search  — search customers
router.get('/', verifyToken, async (req, res) => {
  const { q, limit = 10 } = req.query;
  if (!q || q.trim().length < 2) return res.json([]);

  const customers = await Customer.find({
    isActive: true,
    $or: [
      { name:     { $regex: q, $options: 'i' } },
      { phone:    { $regex: q, $options: 'i' } },
      { shopName: { $regex: q, $options: 'i' } },
    ],
  }).limit(Number(limit)).sort({ updatedAt: -1 });

  res.json(customers);
});

// GET /api/customers/:id  — get one with job history
router.get('/:id', verifyToken, async (req, res) => {
  const customer = await Customer.findById(req.params.id);
  if (!customer) return res.status(404).json({ message: 'Customer not found' });

  const jobs = await Job.find({ phone: customer.phone })
    .sort({ createdAt: -1 })
    .limit(10)
    .select('jobId brand model complaint status createdAt serviceCharge payment');

  res.json({ customer, jobs });
});

// POST /api/customers  — create or update (upsert by phone)
router.post('/', verifyToken, async (req, res) => {
  const { phone, ...rest } = req.body;
  if (!phone) return res.status(400).json({ message: 'Phone is required' });

  const customer = await Customer.findOneAndUpdate(
    { phone: phone.trim() },
    { phone: phone.trim(), ...rest },
    { new: true, upsert: true, runValidators: true }
  );
  res.status(201).json(customer);
});

// PUT /api/customers/:id
router.put('/:id', verifyToken, async (req, res) => {
  const customer = await Customer.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!customer) return res.status(404).json({ message: 'Not found' });
  res.json(customer);
});

module.exports = router;
