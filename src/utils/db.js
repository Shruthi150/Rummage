const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

const User = require('../models/User');
const Listing = require('../models/Listing');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/rummage';

async function connectDB() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('MongoDB Connected successfully! 🍃');
    await runMigration();
  } catch (err) {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  }
}

async function runMigration() {
  try {
    const userCount = await User.countDocuments();
    const listingCount = await Listing.countDocuments();

    const USERS_FILE = path.join(__dirname, '..', '..', 'users.json');
    const LISTINGS_FILE = path.join(__dirname, '..', '..', 'listings.json');

    // Migrate Users
    if (userCount === 0 && fs.existsSync(USERS_FILE)) {
      console.log('Migrating users from users.json to MongoDB...');
      const rawUsers = JSON.parse(fs.readFileSync(USERS_FILE, 'utf8') || '[]');
      
      const usersToInsert = [];
      for (const u of rawUsers) {
        // Hash password if not already hashed
        let hashedPassword = u.password;
        if (!hashedPassword.startsWith('$2a$') && !hashedPassword.startsWith('$2b$')) {
          hashedPassword = await bcrypt.hash(u.password, 10);
        }
        usersToInsert.push({
          name: u.name,
          username: u.username,
          phone: u.phone,
          email: u.email,
          password: hashedPassword,
          address: u.address || '',
          bio: u.bio || ''
        });
      }

      if (usersToInsert.length > 0) {
        await User.insertMany(usersToInsert);
        console.log(`Migrated ${usersToInsert.length} users successfully!`);
      }
    }

    // Migrate Listings
    if (listingCount === 0 && fs.existsSync(LISTINGS_FILE)) {
      console.log('Migrating listings from listings.json to MongoDB...');
      const rawListings = JSON.parse(fs.readFileSync(LISTINGS_FILE, 'utf8') || '[]');
      
      if (rawListings.length > 0) {
        await Listing.insertMany(rawListings);
        console.log(`Migrated ${rawListings.length} listings successfully!`);
      }
    }
  } catch (err) {
    console.error('Database migration error:', err);
  }
}

module.exports = {
  connectDB,
  User,
  Listing
};
