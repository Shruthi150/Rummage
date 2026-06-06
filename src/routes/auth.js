const express = require('express');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');

const User = require('../models/User');
const Listing = require('../models/Listing');
const PendingSignup = require('../models/PendingSignup');
const { setSessionCookie, setSignupCookie, setThemeCookie, clearAuthCookies, getCookieValue } = require('../utils/session');
const { getCurrentUserFromRequest, buildUserPayload } = require('../utils/current-user');
const { sendSignupOtpEmail, sendResendOtpEmail } = require('../utils/mailer');

const router = express.Router();

function createToken() {
  return crypto.randomBytes(24).toString('hex');
}

async function getCurrentUserOrReject(req, res) {
  const user = await getCurrentUserFromRequest(req);
  if (!user) {
    res.status(401).json({ success: false, message: 'Not authenticated.' });
    return null;
  }

  return user;
}

async function getWishlistListings(user) {
  return Listing.find({ id: { $in: user.wishlist || [] } }).sort({ id: -1 });
}

function createEmailOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ success: false, message: 'Username and password are required.' });
  }

  try {
    const user = await User.findOne({ username: new RegExp(`^${username}$`, 'i') });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ success: false, message: 'Invalid username or password.' });
    }

    user.sessionToken = createToken();
    await user.save();
    setSessionCookie(res, user.sessionToken);

    const wishlist = await getWishlistListings(user);
    return res.json({ success: true, user: buildUserPayload(user, wishlist) });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
});

router.post('/signup-init', async (req, res) => {
  const { name, username, phone, email, password } = req.body;

  if (!name || !username || !phone || !email || !password) {
    return res.status(400).json({ success: false, message: 'All fields are required.' });
  }

  try {
    const usernameExists = await User.findOne({ username: new RegExp(`^${username}$`, 'i') });
    if (usernameExists) {
      return res.status(400).json({ success: false, message: 'Username is already taken.' });
    }

    const emailExists = await User.findOne({ email: new RegExp(`^${email}$`, 'i') });
    if (emailExists) {
      return res.status(400).json({ success: false, message: 'Email is already registered.' });
    }

    const phoneExists = await User.findOne({ phone });
    if (phoneExists) {
      return res.status(400).json({ success: false, message: 'Phone number is already registered.' });
    }

    const signupToken = createToken();
    const emailOtp = createEmailOtp();
    await PendingSignup.findOneAndUpdate(
      { token: signupToken },
      {
        token: signupToken,
        emailOtp,
        userData: { name, username, phone, email, password },
        expiresAt: new Date(Date.now() + 10 * 60 * 1000)
      },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
    );

    setSignupCookie(res, signupToken);

    await sendSignupOtpEmail(email, emailOtp, name);

    return res.json({
      success: true,
      signupToken,
      message: 'A verification code has been sent to your email.'
    });
  } catch (error) {
    console.error('Signup init error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
});

router.post('/signup-verify', async (req, res) => {
  const { emailOtp } = req.body;
  const signupToken = req.body.signupToken || getCookieValue(req, 'rummage_signup_token');

  if (!signupToken || !emailOtp) {
    return res.status(400).json({ success: false, message: 'Verification details and email OTP are required.' });
  }

  const session = await PendingSignup.findOne({ token: signupToken });
  if (!session) {
    return res.status(400).json({ success: false, message: 'Signup session expired or invalid. Please sign up again.' });
  }

  if (emailOtp !== session.emailOtp) {
    return res.status(400).json({ success: false, message: 'Incorrect email OTP code.' });
  }

  try {
    const usernameExists = await User.findOne({ username: new RegExp(`^${session.userData.username}$`, 'i') });
    if (usernameExists) {
      await PendingSignup.deleteOne({ token: signupToken });
      return res.status(400).json({ success: false, message: 'Username was taken while verifying.' });
    }

    const hashedPassword = await bcrypt.hash(session.userData.password, 10);
    const newUser = new User({
      name: session.userData.name,
      username: session.userData.username,
      phone: session.userData.phone,
      email: session.userData.email,
      password: hashedPassword,
      address: '',
      bio: '',
      theme: 'light',
      wishlist: []
    });

    newUser.sessionToken = createToken();
    await newUser.save();
    await PendingSignup.deleteOne({ token: signupToken });
    clearAuthCookies(res);
    setSessionCookie(res, newUser.sessionToken);

    return res.json({ success: true, user: buildUserPayload(newUser, []) });
  } catch (error) {
    console.error('Signup verify error:', error);
    return res.status(500).json({ success: false, message: 'Failed to create user account.' });
  }
});

router.post('/signup-resend', async (req, res) => {
  const signupToken = req.body.signupToken || getCookieValue(req, 'rummage_signup_token');

  if (!signupToken) {
    return res.status(400).json({ success: false, message: 'Signup session expired or invalid. Please sign up again.' });
  }

  const session = await PendingSignup.findOne({ token: signupToken });
  if (!session) {
    return res.status(400).json({ success: false, message: 'Signup session expired or invalid. Please sign up again.' });
  }

  try {
    const newEmailOtp = createEmailOtp();
    session.emailOtp = newEmailOtp;
    session.expiresAt = new Date(Date.now() + 10 * 60 * 1000);
    await session.save();

    await sendResendOtpEmail(session.userData.email, newEmailOtp, session.userData.name);

    return res.json({
      success: true,
      message: 'A fresh verification code has been sent to your email.'
    });
  } catch (error) {
    console.error('Resend OTP error:', error);
    return res.status(500).json({ success: false, message: 'Failed to resend verification code.' });
  }
});

router.get('/me', async (req, res) => {
  const user = await getCurrentUserFromRequest(req);
  if (!user) {
    return res.status(401).json({ success: false, message: 'Not authenticated.' });
  }

  const wishlist = await getWishlistListings(user);
  return res.json({ success: true, user: buildUserPayload(user, wishlist) });
});

router.post('/logout', async (req, res) => {
  const user = await getCurrentUserFromRequest(req);
  if (user) {
    user.sessionToken = null;
    await user.save();
  }

  clearAuthCookies(res);
  return res.json({ success: true });
});

router.get('/theme', async (req, res) => {
  const user = await getCurrentUserFromRequest(req);
  if (!user) {
    const theme = getCookieValue(req, 'rummage_theme') || 'light';
    return res.json({ success: true, theme });
  }

  return res.json({ success: true, theme: user.theme || 'light' });
});

router.post('/theme', async (req, res) => {
  const { theme } = req.body;
  if (theme !== 'light' && theme !== 'dark') {
    return res.status(400).json({ success: false, message: 'Invalid theme value.' });
  }

  const user = await getCurrentUserFromRequest(req);
  if (user) {
    user.theme = theme;
    await user.save();
  } else {
    setThemeCookie(res, theme);
  }

  return res.json({ success: true, theme });
});

router.get('/wishlist', async (req, res) => {
  const user = await getCurrentUserOrReject(req, res);
  if (!user) return;

  const wishlist = await getWishlistListings(user);
  return res.json({ success: true, wishlist });
});

router.post('/update-profile', async (req, res) => {
  const user = await getCurrentUserOrReject(req, res);
  if (!user) return;

  const { username, name, email, phone, address, bio } = req.body;

  if (!user.username) {
    return res.status(400).json({ success: false, message: 'Current user is unavailable.' });
  }

  try {
    if (username && username.toLowerCase() !== user.username.toLowerCase()) {
      const usernameExists = await User.findOne({ username: new RegExp(`^${username}$`, 'i') });
      if (usernameExists) {
        return res.status(400).json({ success: false, message: 'Username is already taken.' });
      }
    }

    if (email && email.toLowerCase() !== user.email.toLowerCase()) {
      const emailExists = await User.findOne({ email: new RegExp(`^${email}$`, 'i') });
      if (emailExists) {
        return res.status(400).json({ success: false, message: 'Email is already registered.' });
      }
    }

    if (phone && phone !== user.phone) {
      const phoneExists = await User.findOne({ phone });
      if (phoneExists) {
        return res.status(400).json({ success: false, message: 'Phone number is already registered.' });
      }
    }

    const updatePayload = {};
    if (name) updatePayload.name = name;
    if (username) updatePayload.username = username;
    if (email) updatePayload.email = email;
    if (phone) updatePayload.phone = phone;
    if (address !== undefined) updatePayload.address = address;
    if (bio !== undefined) updatePayload.bio = bio;

    await User.updateOne({ _id: user._id }, { $set: updatePayload });

    const refreshedUser = await User.findById(user._id);
    const wishlist = await getWishlistListings(refreshedUser);
    return res.json({ success: true, user: buildUserPayload(refreshedUser, wishlist) });
  } catch (error) {
    console.error('Update profile error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update profile.' });
  }
});

router.post('/wishlist', async (req, res) => {
  const user = await getCurrentUserOrReject(req, res);
  if (!user) return;

  const { wishlistIds } = req.body;
  if (!Array.isArray(wishlistIds)) {
    return res.status(400).json({ success: false, message: 'wishlistIds must be an array.' });
  }

  const normalizedWishlistIds = wishlistIds.map(id => Number(id)).filter(id => Number.isFinite(id));
  await User.updateOne({ _id: user._id }, { $set: { wishlist: normalizedWishlistIds } });

  const refreshedUser = await User.findById(user._id);
  const wishlist = await getWishlistListings(refreshedUser);
  return res.json({ success: true, wishlist });
});

module.exports = router;