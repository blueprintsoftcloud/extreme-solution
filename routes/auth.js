const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { verifyToken, isOwner } = require('../middleware/auth');

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '8h' });

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password)
    return res.status(400).json({ message: 'Username and password required' });

  const user = await User.findOne({ username: username.toLowerCase() });
  if (!user || !user.isActive)
    return res.status(401).json({ message: 'Invalid credentials' });

  const match = await user.matchPassword(password);
  if (!match) return res.status(401).json({ message: 'Invalid credentials' });

  res.json({
    token: signToken(user._id),
    user: { id: user._id, name: user.name, username: user.username, role: user.role },
  });
});

// POST /api/auth/register  (Owner only — seed or admin use)
router.post('/register', verifyToken, isOwner, async (req, res) => {
  const { name, username, password, role, phone } = req.body;
  const exists = await User.findOne({ username: username.toLowerCase() });
  if (exists) return res.status(400).json({ message: 'Username already taken' });

  const user = await User.create({ name, username, password, role: role || 'Staff', phone });
  res.status(201).json({ message: 'User created', userId: user._id });
});

// GET /api/auth/me
router.get('/me', verifyToken, (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;
