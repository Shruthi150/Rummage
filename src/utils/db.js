const mongoose = require('mongoose');

const User = require('../models/User');
const Listing = require('../models/Listing');

const MONGODB_URI = process.env.MONGODB_URI;
let connectPromise = null;

async function connectDB() {
  if (!MONGODB_URI) {
    throw new Error('MONGODB_URI is not configured.');
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (connectPromise) {
    return connectPromise;
  }

  try {
    connectPromise = mongoose.connect(MONGODB_URI).then(() => {
      console.log('MongoDB Connected successfully! 🍃');
      return mongoose.connection;
    });
    return await connectPromise;
  } catch (err) {
    connectPromise = null;
    console.error('MongoDB connection error:', err);
    process.exit(1);
  }
}

module.exports = {
  connectDB,
  User,
  Listing
};
