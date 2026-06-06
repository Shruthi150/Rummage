import { initThemeToggle } from './theme.js';
import { signupVerify } from './api.js';
import { showToast } from './utils.js';
import { getCurrentUser } from './api.js';

document.addEventListener('DOMContentLoaded', async () => {
  // Theme setup
  initThemeToggle('theme-toggle', (newTheme) => {
    showToast(`Theme changed to ${newTheme}!`, 'success');
  });

  try {
    const session = await getCurrentUser();
    if (session.user) {
      window.location.href = 'home.html';
      return;
    }
  } catch {
    // Not logged in.
  }

  // DOM elements
  const otpForm = document.getElementById('form-otp');
  const signupToken = new URLSearchParams(window.location.search).get('signupToken') || '';

  if (!signupToken) {
    showToast('No active signup session found. Please sign up again.', 'error');
    setTimeout(() => {
      window.location.href = 'signup.html';
    }, 1500);
    return;
  }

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
      await signupVerify(signupToken, emailOtp, phoneOtp);
      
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
