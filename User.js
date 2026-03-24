const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name:     { type: String, required: true, unique: true, trim: true },
  password: { type: String, default: null },
  mode:     { type: String, enum: ['child', 'adult'], default: 'child' },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
