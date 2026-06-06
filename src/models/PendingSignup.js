const mongoose = require('mongoose');

const PendingSignupSchema = new mongoose.Schema({
  token: { type: String, required: true, unique: true, index: true },
  emailOtp: { type: String, required: true },
  phoneOtp: { type: String, required: true },
  userData: {
    name: { type: String, required: true },
    username: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true },
    password: { type: String, required: true }
  },
  expiresAt: { type: Date, required: true, index: { expires: 0 } }
}, { timestamps: true });

module.exports = mongoose.model('PendingSignup', PendingSignupSchema);