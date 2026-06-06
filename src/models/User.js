const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  username: { type: String, required: true, unique: true, index: true },
  phone: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  address: { type: String, default: '' },
  bio: { type: String, default: '' },
  theme: { type: String, default: 'light' },
  wishlist: { type: [Number], default: [] },
  sessionToken: { type: String, default: null, index: true }
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);
