const mongoose = require('mongoose');

async function connect() {
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error('MONGO_URI not set in .env');

  await mongoose.connect(uri);
  console.log('MongoDB connected:', uri.split('@').pop()); // hide credentials in log
}

module.exports = { connect };
