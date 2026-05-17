const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const User = require('../models/User');
const { verifyToken, isOwner } = require('../middleware/auth');

// GET /api/users/technicians  — Staff-role users only (for job assignment dropdown)
router.get('/technicians', verifyToken, async (req, res) => {
  const techs = await User.find({ isActive: true, role: 'Staff' }).select('name username role _id phone');
  res.json(techs);
});

// GET /api/users/:id/stats  — job statistics for a specific technician
router.get('/:id/stats', verifyToken, isOwner, async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id))
    return res.status(400).json({ message: 'Invalid user ID' });

  const Job = require('../models/Job');
  const techId = new mongoose.Types.ObjectId(req.params.id);

  const [total, pending, inProgress, completed, delivered, returned, recent] = await Promise.all([
    Job.countDocuments({ technician: techId }),
    Job.countDocuments({ technician: techId, status: 'Pending' }),
    Job.countDocuments({ technician: techId, status: 'In Progress' }),
    Job.countDocuments({ technician: techId, status: 'Completed' }),
    Job.countDocuments({ technician: techId, status: 'Delivered' }),
    Job.countDocuments({ technician: techId, status: 'Returned' }),
    Job.find({ technician: techId })
      .sort({ createdAt: -1 })
      .limit(15)
      .select('jobId customerName brand model complaint status createdAt serviceCharge payment'),
  ]);

  res.json({ total, pending, inProgress, completed, delivered, returned, recent });
});

// GET /api/users  (Owner only)
router.get('/', verifyToken, isOwner, async (req, res) => {
  const users = await User.find().select('-password');
  res.json(users);
});

// PUT /api/users/:id  (Owner only)
router.put('/:id', verifyToken, isOwner, async (req, res) => {
  const { name, phone, role, isActive, password } = req.body;
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });

  if (name) user.name = name;
  if (phone !== undefined) user.phone = phone;
  if (role) user.role = role;
  if (typeof isActive === 'boolean') user.isActive = isActive;
  if (password) user.password = password;

  await user.save();
  res.json({ message: 'User updated' });
});

// DELETE /api/users/:id (Owner only — soft delete)
router.delete('/:id', verifyToken, isOwner, async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, { isActive: false });
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({ message: 'User deactivated' });
});

module.exports = router;
