import { initThemeToggle } from './theme.js';
import { login } from './api.js';
import { showToast, setCurrentUser, initPasswordToggles } from './utils.js';

document.addEventListener('DOMContentLoaded', () => {
  // Theme setup
  initThemeToggle('theme-toggle', (newTheme) => {
    showToast(`Theme changed to ${newTheme}!`, 'success');
  });

  // Check if user is already logged in, redirect to home directly
  const currentUser = localStorage.getItem('rummage_user');
  if (currentUser) {
    window.location.href = 'home.html';
    return;
  }

  // Bind password eye toggle logic
  initPasswordToggles();

  // DOM elements
  const loginForm = document.getElementById('form-login');
  const btnForgotPassword = document.getElementById('btn-forgot-password');
  const forgotPasswordModal = document.getElementById('forgot-password-modal');
  const btnCloseModal = document.getElementById('btn-close-modal');
  const btnCloseModalOk = document.getElementById('btn-close-modal-ok');

  // Login form handler
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const username = loginForm.elements['username'].value.trim();
    const password = loginForm.elements['password'].value;

    if (!username || !password) {
      showToast('Please fill in both fields.', 'error');
      return;
    }

    try {
      showToast('Logging in...', 'info');
      const result = await login(username, password);
      
      setCurrentUser(result.user);
      showToast(`Welcome back, ${result.user.name}!`, 'success');
      
      // Redirect to homepage
      setTimeout(() => {
        window.location.href = 'home.html';
      }, 500);
    } catch (err) {
      showToast(err.message || 'Login failed.', 'error');
    }
  });

  // Modal helpers
  function openModal() {
    forgotPasswordModal.classList.remove('hidden');
  }

  function closeModal() {
    forgotPasswordModal.classList.add('hidden');
  }

  btnForgotPassword.addEventListener('click', openModal);
  btnCloseModal.addEventListener('click', closeModal);
  btnCloseModalOk.addEventListener('click', closeModal);

  // Close modal when clicking outside the card content
  forgotPasswordModal.addEventListener('click', (e) => {
    if (e.target === forgotPasswordModal) {
      closeModal();
    }
  });
});
