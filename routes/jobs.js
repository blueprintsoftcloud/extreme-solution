const express = require('express');
const router = express.Router();
const Job = require('../models/Job');
const { verifyToken, isOwner } = require('../middleware/auth');

// Helper: generate invoice number
const genInvoice = async () => {
  const count = await Job.countDocuments({ invoiceNo: { $exists: true, $ne: null } });
  const seq = String(count + 1).padStart(5, '0');
  const fy = getFY();
  return `INV${seq}/${fy}`;
};

function getFY() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const startYear = month >= 4 ? year : year - 1;
  const endYear = String(startYear + 1).slice(-2);
  return `${String(startYear).slice(-2)}-${endYear}`;
}

// POST /api/jobs  — create new job
router.post('/', verifyToken, async (req, res) => {
  try {
    const job = await Job.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json(job);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// GET /api/jobs  — list with filters
router.get('/', verifyToken, async (req, res) => {
  const { status, technician, search, page = 1, limit = 20, phone, fromDate, toDate } = req.query;
  const query = {};

  if (status) {
    query.status = status.includes(',')
      ? { $in: status.split(',').map(s => s.trim()) }
      : status;
  }
  if (technician) query.technician = technician;
  if (phone) query.phone = phone;
  if (search) {
    query.$or = [
      { jobId: { $regex: search, $options: 'i' } },
      { customerName: { $regex: search, $options: 'i' } },
      { phone: { $regex: search, $options: 'i' } },
      { 'payment.mode': { $regex: search, $options: 'i' } },
    ];
  }
  if (fromDate || toDate) {
    query.createdAt = {};
    if (fromDate) query.createdAt.$gte = new Date(fromDate);
    if (toDate) {
      const end = new Date(toDate);
      end.setHours(23, 59, 59, 999);
      query.createdAt.$lte = end;
    }
  }

  // Staff only see their technician's jobs (unless they created them)
  if (req.user.role === 'Staff') {
    // No extra filter — staff can see all jobs they can work on
  }

  const skip = (Number(page) - 1) * Number(limit);
  const [jobs, total] = await Promise.all([
    Job.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)).populate('technician', 'name'),
    Job.countDocuments(query),
  ]);

  res.json({ jobs, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
});

// GET /api/jobs/stats  (Owner only)
router.get('/stats', verifyToken, isOwner, async (req, res) => {
  const [total, pending, inProgress, completed, delivered, returned] = await Promise.all([
    Job.countDocuments(),
    Job.countDocuments({ status: 'Pending' }),
    Job.countDocuments({ status: 'In Progress' }),
    Job.countDocuments({ status: 'Completed' }),
    Job.countDocuments({ status: 'Delivered' }),
    Job.countDocuments({ status: 'Returned' }),
  ]);

  const revenueAgg = await Job.aggregate([
    { $match: { 'payment.status': 'Paid' } },
    { $group: { _id: '$payment.mode', total: { $sum: '$payment.amount' } } },
  ]);

  const creditAgg = await Job.aggregate([
    { $match: { 'payment.mode': 'Credit', 'payment.status': 'Pending' } },
    { $group: { _id: '$customerName', total: { $sum: '$payment.amount' }, phone: { $first: '$phone' } } },
  ]);

  const monthlyAgg = await Job.aggregate([
    { $match: { 'payment.status': 'Paid' } },
    {
      $group: {
        _id: { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } },
        revenue: { $sum: '$payment.amount' },
        count: { $sum: 1 },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
    { $limit: 12 },
  ]);

  // Top customers by job count (individual + shop combined)
  const topCustomers = await Job.aggregate([
    {
      $group: {
        _id: { name: '$customerName', phone: '$phone' },
        jobCount:    { $sum: 1 },
        totalBilled: { $sum: '$payment.amount' },
        totalPaid:   { $sum: { $cond: [{ $eq: ['$payment.status', 'Paid'] }, '$payment.amount', 0] } },
        lastJobDate: { $max: '$createdAt' },
      },
    },
    { $sort: { jobCount: -1 } },
    { $limit: 10 },
    {
      $project: {
        _id: 0,
        name:        '$_id.name',
        phone:       '$_id.phone',
        jobCount:    1,
        totalBilled: 1,
        totalPaid:   1,
        lastJobDate: 1,
      },
    },
  ]);

  // Top Mobile-Shop customers (type = 'Shop' in Customer collection)
  const topShops = await Job.aggregate([
    {
      $lookup: {
        from: 'customers',
        let: { phone: '$phone' },
        pipeline: [
          { $match: { $expr: { $and: [{ $eq: ['$phone', '$$phone'] }, { $eq: ['$type', 'Shop'] }] } } },
          { $project: { shopName: 1 } },
        ],
        as: 'shopInfo',
      },
    },
    { $match: { $expr: { $gt: [{ $size: '$shopInfo' }, 0] } } },
    {
      $group: {
        _id: { name: '$customerName', phone: '$phone' },
        jobCount:    { $sum: 1 },
        totalBilled: { $sum: '$payment.amount' },
        totalPaid:   { $sum: { $cond: [{ $eq: ['$payment.status', 'Paid'] }, '$payment.amount', 0] } },
        shopName:    { $first: { $arrayElemAt: ['$shopInfo.shopName', 0] } },
        lastJobDate: { $max: '$createdAt' },
      },
    },
    { $sort: { jobCount: -1 } },
    { $limit: 10 },
    {
      $project: {
        _id: 0,
        name:        '$_id.name',
        phone:       '$_id.phone',
        jobCount:    1,
        totalBilled: 1,
        totalPaid:   1,
        shopName:    1,
        lastJobDate: 1,
      },
    },
  ]);

  // Individual vs Shop job & revenue breakdown
  const customerTypeAgg = await Job.aggregate([
    {
      $lookup: {
        from: 'customers',
        let: { phone: '$phone' },
        pipeline: [
          { $match: { $expr: { $eq: ['$phone', '$$phone'] } } },
          { $project: { type: 1 } },
        ],
        as: 'custInfo',
      },
    },
    {
      $addFields: {
        custType: {
          $cond: {
            if:   { $gt: [{ $size: '$custInfo' }, 0] },
            then: { $arrayElemAt: ['$custInfo.type', 0] },
            else: 'Individual',
          },
        },
      },
    },
    {
      $group: {
        _id:       '$custType',
        jobCount:  { $sum: 1 },
        revenue:   { $sum: { $cond: [{ $eq: ['$payment.status', 'Paid'] }, '$payment.amount', 0] } },
        customers: { $addToSet: '$phone' },
      },
    },
    { $project: { _id: 1, jobCount: 1, revenue: 1, customerCount: { $size: '$customers' } } },
  ]);

  // Top brands by job count
  const brandAgg = await Job.aggregate([
    { $group: { _id: '$brand', count: { $sum: 1 }, revenue: { $sum: { $cond: [{ $eq: ['$payment.status', 'Paid'] }, '$payment.amount', 0] } } } },
    { $sort: { count: -1 } },
    { $limit: 8 },
  ]);

  res.json({
    total, pending, inProgress, completed, delivered, returned,
    revenueAgg, creditAgg, monthlyAgg,
    topCustomers, topShops, customerTypeAgg, brandAgg,
  });
});

// GET /api/jobs/credits  (Owner only)
router.get('/credits', verifyToken, isOwner, async (req, res) => {
  const credits = await Job.find({ 'payment.mode': 'Credit', 'payment.status': 'Pending' })
    .select('jobId customerName phone payment createdAt')
    .sort({ createdAt: -1 });
  res.json(credits);
});

// GET /api/jobs/find?q=JOB00003/26-27  — safe lookup (job IDs contain '/' which breaks path params)
router.get('/find', verifyToken, async (req, res) => {
  const { q } = req.query;
  if (!q) return res.status(400).json({ message: 'Query param q is required' });

  const mongoose = require('mongoose');
  const job = await Job.findOne({
    $or: [
      mongoose.Types.ObjectId.isValid(q) ? { _id: q } : null,
      { jobId: q },
    ].filter(Boolean),
  }).populate('technician', 'name username');

  if (!job) return res.status(404).json({ message: 'Job not found' });
  res.json(job);
});

// GET /api/jobs/:id  — lookup by MongoDB _id only (keep for internal use)
router.get('/:id', verifyToken, async (req, res) => {
  const job = await Job.findById(req.params.id).populate('technician', 'name username');
  if (!job) return res.status(404).json({ message: 'Job not found' });
  res.json(job);
});

// PUT /api/jobs/:id  — update job fields
router.put('/:id', verifyToken, async (req, res) => {
  try {
    const job = await Job.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!job) return res.status(404).json({ message: 'Job not found' });
    res.json(job);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PATCH /api/jobs/:id/status  — change status
router.patch('/:id/status', verifyToken, async (req, res) => {
  const { status, jobRemarks, serviceCharge, spares } = req.body;
  const job = await Job.findById(req.params.id);
  if (!job) return res.status(404).json({ message: 'Job not found' });

  if (['Delivered', 'Returned'].includes(job.status))
    return res.status(400).json({ message: `Cannot change status of a ${job.status} job` });

  job.status = status;
  if (status === 'Completed') job.jobDoneDate = new Date();
  if (jobRemarks !== undefined) job.jobRemarks = jobRemarks;
  if (serviceCharge !== undefined) job.serviceCharge = serviceCharge;
  if (spares) job.spares = spares;

  await job.save();
  res.json(job);
});

// PATCH /api/jobs/:id/return  — mark job as returned (repair not possible)
router.patch('/:id/return', verifyToken, async (req, res) => {
  const { returnReason } = req.body;

  if (!returnReason || !returnReason.trim())
    return res.status(400).json({ message: 'Return reason is mandatory' });

  const job = await Job.findById(req.params.id);
  if (!job) return res.status(404).json({ message: 'Job not found' });

  if (job.status === 'Delivered')
    return res.status(400).json({ message: 'Cannot return an already delivered job' });
  if (job.status === 'Returned')
    return res.status(400).json({ message: 'Job is already marked as returned' });

  job.status       = 'Returned';
  job.returnReason = returnReason.trim();
  job.returnedAt   = new Date();
  job.returnedBy   = req.user._id;

  await job.save();
  res.json(job);
});

// GET /api/jobs/returns  — list all returned jobs (Owner)
router.get('/returns/list', verifyToken, isOwner, async (req, res) => {
  const jobs = await Job.find({ status: 'Returned' })
    .sort({ returnedAt: -1 })
    .select('jobId customerName phone brand model complaint returnReason returnedAt technician')
    .populate('technician', 'name');
  res.json(jobs);
});

// PATCH /api/jobs/:id/deliver  — mark delivered with payment
router.patch('/:id/deliver', verifyToken, async (req, res) => {
  const { amount, mode } = req.body;
  const job = await Job.findById(req.params.id);
  if (!job) return res.status(404).json({ message: 'Job not found' });
  if (job.status !== 'Completed')
    return res.status(400).json({ message: 'Job must be Completed before delivery' });

  job.status = 'Delivered';
  job.deliveredAt = new Date();
  job.invoiceNo = await genInvoice();
  job.payment = {
    amount: Number(amount),
    mode,
    status: mode === 'Credit' ? 'Pending' : 'Paid',
    paidAt: mode !== 'Credit' ? new Date() : undefined,
  };

  await job.save();
  res.json(job);
});

module.exports = router;
