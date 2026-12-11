const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  username: { type: String, required: true, unique: true, index: true },
  phone: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  address: {
    streetAddress: { type: String, default: '' },
    city: { type: String, default: '' },
    state: { type: String, default: '' },
    pincode: { type: String, default: '' }
  },
  bio: { type: String, default: '' },
  theme: { type: String, default: 'light' },
  wishlist: { type: [Number], default: [] },
  sessionToken: { type: String, default: null, index: true },
  pendingEmailUpdate: { type: String, default: null },
  pendingEmailOtp: { type: String, default: null }
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);
