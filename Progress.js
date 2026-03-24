const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema({
  userId:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  game:     { type: String, required: true },
  points:   { type: Number, default: 0 },
  streak:   { type: Number, default: 0 },
  accuracy: { type: Number, default: 0 },  // percentage 0-100
  sessions: { type: Number, default: 0 },
}, { timestamps: true });

// One record per user+game
progressSchema.index({ userId: 1, game: 1 }, { unique: true });

module.exports = mongoose.model('Progress', progressSchema);
