/**
 * @file authController.js
 * @description Handles user authentication, registration, profile updates, and OTP flows.
 */

const crypto = require('crypto');
const bcrypt = require('bcryptjs');

const User = require('../models/User');
const Listing = require('../models/Listing');
const PendingSignup = require('../models/PendingSignup');
const { setSessionCookie, setSignupCookie, setThemeCookie, clearAuthCookies, getCookieValue } = require('../utils/session');
const { getCurrentUserFromRequest, buildUserPayload } = require('../utils/current-user');
const { sendSignupOtpEmail, sendResendOtpEmail } = require('../utils/mailer');

/**
 * Generates a random hexadecimal token for session or signup tracking.
 * @returns {string} 48-character hex string.
 */
function createToken() {
  return crypto.randomBytes(24).toString('hex');
}

/**
 * Validates the current user from the request or sends a 401 response.
 * @param {object} req - Express request object.
 * @param {object} res - Express response object.
 * @returns {Promise<object|null>} The authenticated user document, or null if unauthenticated.
 */
async function getCurrentUserOrReject(req, res) {
  const user = await getCurrentUserFromRequest(req);
  if (!user) {
    res.status(401).json({ success: false, message: 'Not authenticated.' });
    return null;
  }
  return user;
}

/**
 * Fetches the user's wishlist listings from the database.
 * @param {object} user - The user document.
 * @returns {Promise<Array>} Array of listing objects sorted by ID descending.
 */
async function getWishlistListings(user) {
  return Listing.find({ id: { $in: user.wishlist || [] } }).sort({ id: -1 });
}

/**
 * Generates a 6-digit numeric OTP code.
 * @returns {string} OTP string.
 */
function createEmailOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

/**
 * Authenticates a user and sets a session cookie.
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
exports.login = async (req, res) => {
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
};

/**
 * Initializes the signup process by generating an OTP and sending it via email.
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
exports.signupInit = async (req, res) => {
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
};

/**
 * Verifies the signup OTP and creates the final User document.
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
exports.signupVerify = async (req, res) => {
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
      address: {},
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
};

/**
 * Resends a fresh OTP code for the active signup session.
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
exports.signupResend = async (req, res) => {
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
};

/**
 * Fetches the currently authenticated user's profile and wishlist.
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
exports.getMe = async (req, res) => {
  const user = await getCurrentUserFromRequest(req);
  if (!user) {
    return res.status(401).json({ success: false, message: 'Not authenticated.' });
  }

  const wishlist = await getWishlistListings(user);
  return res.json({ success: true, user: buildUserPayload(user, wishlist) });
};

/**
 * Logs out the current user by clearing the session.
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
exports.logout = async (req, res) => {
  const user = await getCurrentUserFromRequest(req);
  if (user) {
    user.sessionToken = null;
    await user.save();
  }

  clearAuthCookies(res);
  return res.json({ success: true });
};

/**
 * Retrieves the current theme preference.
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
exports.getTheme = async (req, res) => {
  const user = await getCurrentUserFromRequest(req);
  if (!user) {
    const theme = getCookieValue(req, 'rummage_theme') || 'light';
    return res.json({ success: true, theme });
  }
  return res.json({ success: true, theme: user.theme || 'light' });
};

/**
 * Updates the user's theme preference.
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
exports.updateTheme = async (req, res) => {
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
};

/**
 * Fetches the user's wishlist listings.
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
exports.getWishlist = async (req, res) => {
  const user = await getCurrentUserOrReject(req, res);
  if (!user) return;

  const wishlist = await getWishlistListings(user);
  return res.json({ success: true, wishlist });
};

/**
 * Initializes the email update process by sending an OTP.
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
exports.initEmailUpdate = async (req, res) => {
  const user = await getCurrentUserOrReject(req, res);
  if (!user) return;

  const { newEmail } = req.body;
  if (!newEmail || newEmail.toLowerCase() === user.email.toLowerCase()) {
    return res.status(400).json({ success: false, message: 'Invalid or unchanged email.' });
  }

  const emailExists = await User.findOne({ email: new RegExp(`^${newEmail}$`, 'i') });
  if (emailExists) {
    return res.status(400).json({ success: false, message: 'Email is already registered.' });
  }

  const emailOtp = createEmailOtp();
  user.pendingEmailUpdate = newEmail;
  user.pendingEmailOtp = emailOtp;
  await user.save();

  await sendSignupOtpEmail(newEmail, emailOtp, user.name);
  return res.json({ success: true, message: 'Verification code sent to new email.' });
};

/**
 * Verifies the email update OTP and applies the new email.
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
exports.verifyEmailUpdate = async (req, res) => {
  const user = await getCurrentUserOrReject(req, res);
  if (!user) return;

  const { emailOtp } = req.body;
  if (!emailOtp) return res.status(400).json({ success: false, message: 'OTP is required.' });

  if (user.pendingEmailOtp !== emailOtp) {
    return res.status(400).json({ success: false, message: 'Incorrect OTP code.' });
  }

  user.email = user.pendingEmailUpdate;
  user.pendingEmailUpdate = undefined;
  user.pendingEmailOtp = undefined;
  await user.save();

  const wishlist = await getWishlistListings(user);
  return res.json({ success: true, user: buildUserPayload(user, wishlist) });
};

/**
 * Updates textual profile fields.
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
exports.updateProfile = async (req, res) => {
  const user = await getCurrentUserOrReject(req, res);
  if (!user) return;

  const { username, name, phone, address, bio } = req.body;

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

    if (phone && phone !== user.phone) {
      const phoneExists = await User.findOne({ phone });
      if (phoneExists) {
        return res.status(400).json({ success: false, message: 'Phone number is already registered.' });
      }
    }

    const updatePayload = {};
    if (name) updatePayload.name = name;
    if (username) updatePayload.username = username;
    if (phone) updatePayload.phone = phone;
    if (address !== undefined) {
      if (typeof address === 'object') {
        updatePayload.address = address;
      }
    }
    if (bio !== undefined) updatePayload.bio = bio;

    await User.updateOne({ _id: user._id }, { $set: updatePayload });

    const refreshedUser = await User.findById(user._id);
    const wishlist = await getWishlistListings(refreshedUser);
    return res.json({ success: true, user: buildUserPayload(refreshedUser, wishlist) });
  } catch (error) {
    console.error('Update profile error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update profile.' });
  }
};

/**
 * Updates the user's wishlist array.
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
exports.updateWishlist = async (req, res) => {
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
};
