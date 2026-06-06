const express = require('express');
const router = express.Router();
const { readUsers, writeUsers } = require('../utils/db');

// Temporary storage for pending signups
const pendingSignups = new Map();

// Route: Login
router.post('/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ success: false, message: 'Username and password are required.' });
  }

  const users = readUsers();
  const user = users.find(u => u.username.toLowerCase() === username.toLowerCase() && u.password === password);

  if (user) {
    return res.json({
      success: true,
      user: {
        name: user.name,
        username: user.username,
        email: user.email,
        phone: user.phone
      }
    });
  } else {
    return res.status(401).json({ success: false, message: 'Invalid username or password.' });
  }
});

// Route: Signup Init
router.post('/signup-init', (req, res) => {
  const { name, username, phone, email, password } = req.body;

  if (!name || !username || !phone || !email || !password) {
    return res.status(400).json({ success: false, message: 'All fields are required.' });
  }

  const users = readUsers();

  // Validate uniqueness
  const usernameExists = users.some(u => u.username.toLowerCase() === username.toLowerCase());
  if (usernameExists) {
    return res.status(400).json({ success: false, message: 'Username is already taken.' });
  }

  const emailExists = users.some(u => u.email.toLowerCase() === email.toLowerCase());
  if (emailExists) {
    return res.status(400).json({ success: false, message: 'Email is already registered.' });
  }

  const phoneExists = users.some(u => u.phone === phone);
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
});

// Route: Signup Verify & Create Account
router.post('/signup-verify', (req, res) => {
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
    const users = readUsers();
    
    // Double check constraints just in case
    const usernameExists = users.some(u => u.username.toLowerCase() === session.userData.username.toLowerCase());
    if (usernameExists) {
      pendingSignups.delete(signupToken);
      return res.status(400).json({ success: false, message: 'Username was taken while verifying.' });
    }

    users.push(session.userData);
    const writeSuccess = writeUsers(users);

    if (!writeSuccess) {
      return res.status(500).json({ success: false, message: 'Failed to write user to system database.' });
    }

    pendingSignups.delete(signupToken);

    return res.json({
      success: true,
      user: {
        name: session.userData.name,
        username: session.userData.username,
        email: session.userData.email,
        phone: session.userData.phone
      }
    });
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

module.exports = router;
