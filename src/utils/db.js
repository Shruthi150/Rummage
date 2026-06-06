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
    connectPromise = mongoose
      .connect(MONGODB_URI, { serverSelectionTimeoutMS: 10000 })
      .then((conn) => {
        console.log('MongoDB Connected successfully!');
        return conn.connection;
      })
      .catch((err) => {
        // Reset so a later request can retry instead of caching a rejected promise.
        connectPromise = null;
        throw err;
      });
    return await connectPromise;
  } catch (err) {
    console.error('MongoDB connection error:', err);
    throw err;
  }
}

module.exports = {
  connectDB,
  User,
  Listing
};
