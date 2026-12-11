const express = require('express');
const authController = require('../controllers/authController');

const router = express.Router();

router.post('/login', authController.login);
router.post('/signup-init', authController.signupInit);
router.post('/signup-verify', authController.signupVerify);
router.post('/signup-resend', authController.signupResend);
router.get('/me', authController.getMe);
router.post('/logout', authController.logout);
router.get('/theme', authController.getTheme);
router.post('/theme', authController.updateTheme);
router.get('/wishlist', authController.getWishlist);
router.post('/init-email-update', authController.initEmailUpdate);
router.post('/verify-email-update', authController.verifyEmailUpdate);
router.post('/update-profile', authController.updateProfile);
router.post('/wishlist', authController.updateWishlist);

module.exports = router;