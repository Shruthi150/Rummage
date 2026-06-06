import { initThemeToggle } from './theme.js';
import { signupVerify } from './api.js';
import { showToast, setCurrentUser } from './utils.js';

document.addEventListener('DOMContentLoaded', () => {
  // Theme setup
  initThemeToggle('theme-toggle', (newTheme) => {
    showToast(`Theme changed to ${newTheme}!`, 'success');
  });

  // Redirect if already logged in
  const currentUser = localStorage.getItem('rummage_user');
  if (currentUser) {
    window.location.href = 'home.html';
    return;
  }

  // Load signup session token
  const signupToken = sessionStorage.getItem('rummage_signup_token');
  if (!signupToken) {
    showToast('No active signup session found. Please sign up first.', 'error');
    setTimeout(() => {
      window.location.href = 'signup.html';
    }, 1500);
    return;
  }

  // DOM elements
  const otpForm = document.getElementById('form-otp');

  // Submit Handler
  otpForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const emailOtp = otpForm.elements['emailOtp'].value.trim();
    const phoneOtp = otpForm.elements['phoneOtp'].value.trim();

    if (!emailOtp || !phoneOtp) {
      showToast('Please enter both verification codes.', 'error');
      return;
    }

    try {
      showToast('Verifying details...', 'info');
      const result = await signupVerify(signupToken, emailOtp, phoneOtp);

      // Save user session
      setCurrentUser(result.user);
      
      // Clean up signup token
      sessionStorage.removeItem('rummage_signup_token');
      
      showToast('Account created successfully! Welcome to Rummage.', 'success');

      // Redirect to details page
      setTimeout(() => {
        window.location.href = 'details.html';
      }, 500);
    } catch (err) {
      showToast(err.message || 'OTP verification failed.', 'error');
    }
  });
});
