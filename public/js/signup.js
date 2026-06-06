import { initThemeToggle } from './theme.js';
import { signupInit } from './api.js';
import { showToast, initPasswordToggles } from './utils.js';

document.addEventListener('DOMContentLoaded', () => {
  // Theme setup
  initThemeToggle('theme-toggle', (newTheme) => {
    showToast(`Theme changed to ${newTheme}!`, 'success');
  });

  // Redirect to home if already logged in
  const currentUser = localStorage.getItem('rummage_user');
  if (currentUser) {
    window.location.href = 'home.html';
    return;
  }

  // Bind password eye toggle logic
  initPasswordToggles();

  // DOM elements
  const signupForm = document.getElementById('form-signup');

  // Submit handler
  signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = signupForm.elements['name'].value.trim();
    const username = signupForm.elements['username'].value.trim();
    const phone = signupForm.elements['phone'].value.trim();
    const email = signupForm.elements['email'].value.trim();
    const password = signupForm.elements['password'].value;

    if (!name || !username || !phone || !email || !password) {
      showToast('Please fill out all signup fields.', 'error');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }

    try {
      showToast('Initializing verification...', 'info');
      const result = await signupInit({ name, username, phone, email, password });
      
      // Store session token temporarily
      sessionStorage.setItem('rummage_signup_token', result.signupToken);
      
      showToast('OTPs generated! Let\'s verify your details.', 'success');
      
      // Redirect to OTP verification page
      setTimeout(() => {
        window.location.href = 'otp.html';
      }, 500);
    } catch (err) {
      showToast(err.message || 'Registration failed.', 'error');
    }
  });
});
