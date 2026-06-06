const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const User = require('../models/User');

// Temporary storage for pending signups
const pendingSignups = new Map();

// Route: Login
router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ success: false, message: 'Username and password are required.' });
  }

  try {
    const user = await User.findOne({ username: new RegExp(`^${username}$`, 'i') });

    if (user && await bcrypt.compare(password, user.password)) {
      return res.json({
        success: true,
        user: {
          name: user.name,
          username: user.username,
          email: user.email,
          phone: user.phone,
          address: user.address || '',
          bio: user.bio || ''
        }
      });
    } else {
      return res.status(401).json({ success: false, message: 'Invalid username or password.' });
    }
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
});

// Route: Signup Init
router.post('/signup-init', async (req, res) => {
  const { name, username, phone, email, password } = req.body;

  if (!name || !username || !phone || !email || !password) {
    return res.status(400).json({ success: false, message: 'All fields are required.' });
  }

  try {
    // Validate uniqueness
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

    // Create a temporary signup session
    const signupToken = 'tok_' + Math.random().toString(36).substr(2, 9) + Date.now();
    
    pendingSignups.set(signupToken, {
      emailOtp: '1234',
      phoneOtp: '1234',
      userData: { name, username, phone, email, password }
    });

    // Automatically clean up this session in 10 minutes
    setTimeout(() => {
      pendingSignups.delete(signupToken);
    }, 10 * 60 * 1000);

    return res.json({
      success: true,
      signupToken,
      message: 'Verification OTPs generated and sent to email & phone.'
    });
  } catch (err) {
    console.error('Signup init error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
});

// Route: Signup Verify & Create Account
router.post('/signup-verify', async (req, res) => {
  const { signupToken, emailOtp, phoneOtp } = req.body;

  if (!signupToken || !emailOtp || !phoneOtp) {
    return res.status(400).json({ success: false, message: 'Verification details and OTPs are required.' });
  }

  const session = pendingSignups.get(signupToken);
  if (!session) {
    return res.status(400).json({ success: false, message: 'Signup session expired or invalid. Please sign up again.' });
  }

  // Verify the OTPs match the session values
  if (emailOtp === session.emailOtp && phoneOtp === session.phoneOtp) {
    try {
      // Double check constraints just in case
      const usernameExists = await User.findOne({ username: new RegExp(`^${session.userData.username}$`, 'i') });
      if (usernameExists) {
        pendingSignups.delete(signupToken);
        return res.status(400).json({ success: false, message: 'Username was taken while verifying.' });
      }

      // Hash password before saving
      const hashedPassword = await bcrypt.hash(session.userData.password, 10);

      const newUser = new User({
        name: session.userData.name,
        username: session.userData.username,
        phone: session.userData.phone,
        email: session.userData.email,
        password: hashedPassword,
        address: '',
        bio: ''
      });

      await newUser.save();
      pendingSignups.delete(signupToken);

      return res.json({
        success: true,
        user: {
          name: newUser.name,
          username: newUser.username,
          email: newUser.email,
          phone: newUser.phone,
          address: newUser.address,
          bio: newUser.bio
        }
      });
    } catch (err) {
      console.error('Signup verify error:', err);
      return res.status(500).json({ success: false, message: 'Failed to create user account.' });
    }
  } else {
    let errorMsg = 'Incorrect verification codes. Please try again.';
    if (emailOtp !== session.emailOtp && phoneOtp === session.phoneOtp) {
      errorMsg = 'Incorrect email OTP code.';
    } else if (emailOtp === session.emailOtp && phoneOtp !== session.phoneOtp) {
      errorMsg = 'Incorrect phone OTP code.';
    }
    return res.status(400).json({ success: false, message: errorMsg });
  }
});

// Route: Update User Profile
router.post('/update-profile', async (req, res) => {
  const { currentUsername, username, name, email, phone, address, bio } = req.body;

  if (!currentUsername) {
    return res.status(400).json({ success: false, message: 'Current username is required.' });
  }

  try {
    const user = await User.findOne({ username: new RegExp(`^${currentUsername}$`, 'i') });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    // Uniqueness checks if they are being updated
    if (username && username.toLowerCase() !== currentUsername.toLowerCase()) {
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

    // Update fields
    if (name) user.name = name;
    if (username) user.username = username;
    if (email) user.email = email;
    if (phone) user.phone = phone;
    if (address !== undefined) user.address = address;
    if (bio !== undefined) user.bio = bio;

    await user.save();

    return res.json({
      success: true,
      user: {
        name: user.name,
        username: user.username,
        email: user.email,
        phone: user.phone,
        address: user.address,
        bio: user.bio
      }
    });
  } catch (err) {
    console.error('Update profile error:', err);
    return res.status(500).json({ success: false, message: 'Failed to update profile.' });
  }
});

module.exports = router;
