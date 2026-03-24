const express  = require('express');
const router   = express.Router();
const Progress = require('../models/Progress');

// GET /api/progress/:userId — all games for a user
router.get('/:userId', async (req, res) => {
  try {
    const rows = await Progress.find({ userId: req.params.userId });
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/progress/:userId/summary — totals across all games
router.get('/:userId/summary', async (req, res) => {
  try {
    const [summary] = await Progress.aggregate([
      { $match: { userId: require('mongoose').Types.ObjectId.createFromHexString(req.params.userId) } },
      { $group: {
          _id: null,
          totalPoints:  { $sum: '$points' },
          bestStreak:   { $max: '$streak' },
          totalSessions:{ $sum: '$sessions' },
          avgAccuracy:  { $avg: '$accuracy' }
      }}
    ]);
    res.json(summary || { totalPoints: 0, bestStreak: 0, totalSessions: 0, avgAccuracy: 0 });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/progress/:userId — save/update a game session
// Body: { game, points, streak, accuracy }
router.post('/:userId', async (req, res) => {
  const { game, points = 0, streak = 0, accuracy = 0 } = req.body;
  if (!game) return res.status(400).json({ error: 'game is required' });

  try {
    const existing = await Progress.findOne({ userId: req.params.userId, game });

    let updated;
    if (existing) {
      // Accumulate points, keep best streak, rolling average accuracy
      const newSessions  = existing.sessions + 1;
      const newAccuracy  = Math.round((existing.accuracy * existing.sessions + accuracy) / newSessions);
      updated = await Progress.findOneAndUpdate(
        { userId: req.params.userId, game },
        {
          $inc: { points: points, sessions: 1 },
          $max: { streak },
          $set: { accuracy: newAccuracy }
        },
        { new: true }
      );
    } else {
      updated = await Progress.create({
        userId: req.params.userId,
        game, points, streak, accuracy, sessions: 1
      });
    }

    res.json({ ok: true, progress: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
