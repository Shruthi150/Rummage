let toastTimeout = null;

/**
 * Display a custom floating toast notification at the top of the viewport
 * @param {string} message - Text message to show
 * @param {string} type - 'success', 'error', or 'info'
 */
export function showToast(message, type = 'info', duration = 4000) {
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
  }, duration);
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
