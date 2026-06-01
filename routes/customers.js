const express = require('express');
const router = express.Router();
const Customer = require('../models/Customer');
const Job       = require('../models/Job');
const { verifyToken } = require('../middleware/auth');

// GET /api/customers — search (q provided) or paginated directory listing
router.get('/', verifyToken, async (req, res) => {
  const { q, limit = 20, page = 1, type } = req.query;

  const filter = { isActive: true };
  if (type && (type === 'Individual' || type === 'Shop')) filter.type = type;

  if (q && q.trim().length >= 2) {
    // Autocomplete search — return flat array (backward compat)
    filter.$or = [
      { name:     { $regex: q, $options: 'i' } },
      { phone:    { $regex: q, $options: 'i' } },
      { shopName: { $regex: q, $options: 'i' } },
    ];
    const customers = await Customer.find(filter).limit(Number(limit)).sort({ updatedAt: -1 });
    return res.json(customers);
  }

  // Directory listing — return paginated object
  const skip = (Number(page) - 1) * Number(limit);
  const [customers, total] = await Promise.all([
    Customer.find(filter).sort({ updatedAt: -1 }).skip(skip).limit(Number(limit)),
    Customer.countDocuments(filter),
  ]);
  res.json({ customers, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
});

// GET /api/customers/from-jobs  — derive unique customers from job history (fallback for empty directory)
router.get('/from-jobs', verifyToken, async (req, res) => {
  try {
  const { type } = req.query;
  const rows = await Job.aggregate([
    { $sort: { createdAt: -1 } },
    {
      $group: {
        _id:      '$phone',
        name:     { $first: '$customerName' },
        phone:    { $first: '$phone' },
        address:  { $first: '$address' },
        jobCount: { $sum: 1 },
        lastJob:  { $max: '$createdAt' },
      },
    },
    { $sort: { lastJob: -1 } },
    { $limit: 100 },
    {
      $lookup: {
        from: 'customers',
        localField: '_id',
        foreignField: 'phone',
        as: 'custInfo',
      },
    },
    {
      $project: {
        name:     1,
        phone:    1,
        address:  1,
        jobCount: 1,
        lastJob:  1,
        type: {
          $cond: {
            if:   { $gt: [{ $size: '$custInfo' }, 0] },
            then: { $arrayElemAt: ['$custInfo.type', 0] },
            else: 'Individual',
          },
        },
        shopName: {
          $cond: {
            if:   { $gt: [{ $size: '$custInfo' }, 0] },
            then: { $arrayElemAt: ['$custInfo.shopName', 0] },
            else: null,
          },
        },
      },
    },
  ]);

  const filtered = type ? rows.filter(r => r.type === type) : rows;
  res.json(filtered);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/customers/:id  — get one with job history
router.get('/:id', verifyToken, async (req, res) => {
  // Guard: reject anything that isn't a valid 24-char hex ObjectId
  if (!/^[0-9a-fA-F]{24}$/.test(req.params.id)) {
    return res.status(404).json({ message: 'Customer not found' });
  }

  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) return res.status(404).json({ message: 'Customer not found' });

    const jobs = await Job.find({ phone: customer.phone })
      .sort({ createdAt: -1 })
      .limit(10)
      .select('jobId brand model complaint status createdAt serviceCharge payment');

    res.json({ customer, jobs });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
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
