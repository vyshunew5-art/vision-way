const express  = require('express');
const router   = express.Router();
const bcrypt   = require('bcryptjs');
const User     = require('../models/User');

// POST /api/register  — { name, password }
router.post('/register', async (req, res) => {
  const { name, password } = req.body;
  if (!name || !password) return res.status(400).json({ error: 'Name and password required' });

  try {
    const exists = await User.findOne({ name: new RegExp(`^${name}$`, 'i') });
    if (exists) return res.status(409).json({ error: 'Username already taken' });

    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, password: hash });
    res.json({ ok: true, user: { _id: user._id, name: user.name, mode: user.mode } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/login  — { name, password }
router.post('/login', async (req, res) => {
  const { name, password } = req.body;
  if (!name) return res.status(400).json({ error: 'Name is required' });

  try {
    const user = await User.findOne({ name: new RegExp(`^${name}$`, 'i') });

    // Guest flow — no password needed
    if (!password) {
      if (user) return res.json({ ok: true, user: { _id: user._id, name: user.name, mode: user.mode } });
      const guest = await User.create({ name, password: null });
      return res.json({ ok: true, user: { _id: guest._id, name: guest.name, mode: guest.mode } });
    }

    if (!user) return res.status(404).json({ error: 'User not found' });
    if (!user.password) return res.status(401).json({ error: 'No password set for this account' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ error: 'Incorrect password' });

    res.json({ ok: true, user: { _id: user._id, name: user.name, mode: user.mode } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/user/:name
router.get('/user/:name', async (req, res) => {
  try {
    const user = await User.findOne({ name: new RegExp(`^${req.params.name}$`, 'i') });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ _id: user._id, name: user.name, mode: user.mode });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/user/:id/mode  — { mode: 'child'|'adult' }
router.patch('/user/:id/mode', async (req, res) => {
  const { mode } = req.body;
  if (!['child', 'adult'].includes(mode)) return res.status(400).json({ error: 'Invalid mode' });
  try {
    await User.findByIdAndUpdate(req.params.id, { mode });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
