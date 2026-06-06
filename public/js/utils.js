let toastTimeout = null;

/**
 * Display a custom floating toast notification at the top of the viewport
 * @param {string} message - Text message to show
 * @param {string} type - 'success', 'error', or 'info'
 */
export function showToast(message, type = 'info') {
  const toastEl = document.getElementById('toast-notification');
  const toastMsgEl = document.getElementById('toast-message');
  
  if (!toastEl || !toastMsgEl) return;

  if (toastTimeout) {
    clearTimeout(toastTimeout);
  }

  toastEl.className = 'toast';
  toastEl.classList.remove('hidden');

  if (type === 'error') {
    toastEl.classList.add('toast-error');
  } else if (type === 'success') {
    toastEl.classList.add('toast-success');
  }

  toastMsgEl.textContent = message;

  toastTimeout = setTimeout(() => {
    toastEl.classList.add('hidden');
  }, 4000);
}

/**
 * Get the currently logged-in user from LocalStorage
 * @returns {object|null}
 */
export function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem('rummage_user') || 'null');
  } catch (err) {
    console.error('Failed to parse current user:', err);
    return null;
  }
}

/**
 * Set the currently logged-in user to LocalStorage
 * @param {object|null} user 
 */
export function setCurrentUser(user) {
  if (user) {
    localStorage.setItem('rummage_user', JSON.stringify(user));
  } else {
    localStorage.removeItem('rummage_user');
  }
}

/**
 * Log out and return to the home landing page
 */
export function logout() {
  setCurrentUser(null);
  sessionStorage.clear();
  showToast('Successfully logged out.', 'success');
  setTimeout(() => {
    window.location.href = 'index.html';
  }, 500);
}

/**
 * Initializes password visibility toggles on forms
 */
export function initPasswordToggles() {
  document.querySelectorAll('.password-toggle').forEach(button => {
    button.addEventListener('click', (e) => {
      e.preventDefault(); // Prevent accidental form submissions
      const input = button.previousElementSibling;
      if (input.type === 'password') {
        input.type = 'text';
        button.classList.add('active');
      } else {
        input.type = 'password';
        button.classList.remove('active');
      }
    });
  });
}
