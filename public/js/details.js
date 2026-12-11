import { initThemeToggle } from './theme.js';
import { updateProfile } from './api.js';
import { showToast } from './utils.js';
import { getCurrentUser } from './api.js';

document.addEventListener('DOMContentLoaded', async () => {
  // Theme setup
  initThemeToggle('theme-toggle', (newTheme) => {
    showToast(`Theme changed to ${newTheme}!`, 'success');
  });

  let session;
  try {
    session = await getCurrentUser();
  } catch {
    session = null;
  }

  const user = session ? session.user : null;
  if (!user) {
    window.location.replace('login.html');
    return;
  }

  const detailsForm = document.getElementById('form-details');
  const btnSkip = document.getElementById('btn-skip-details');

  const customStateWrapper = document.getElementById('custom-state-wrapper');
  const customStateTrigger = document.getElementById('custom-state-trigger');
  const customStateDisplay = document.getElementById('custom-state-display');
  const customStateOptions = document.querySelectorAll('#custom-state-options .custom-option');
  const hiddenStateInput = document.getElementById('details-state');

  if (customStateTrigger) {
    customStateTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      customStateWrapper.classList.toggle('open');
    });
  }

  customStateOptions.forEach(option => {
    option.addEventListener('click', (e) => {
      e.stopPropagation();
      const value = option.getAttribute('data-value');
      customStateDisplay.textContent = option.textContent;
      hiddenStateInput.value = value;
      customStateWrapper.classList.remove('open');
      customStateOptions.forEach(opt => opt.classList.remove('selected'));
      option.classList.add('selected');
    });
  });

  document.addEventListener('click', () => {
    if (customStateWrapper) customStateWrapper.classList.remove('open');
  });

  // Submit form handler
  detailsForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const streetAddress = detailsForm.elements['streetAddress'].value.trim();
    const city = detailsForm.elements['city'].value.trim();
    const state = detailsForm.elements['state'].value;
    const pincode = detailsForm.elements['pincode'].value.trim();
    const bio = detailsForm.elements['bio'].value.trim();

    if (!streetAddress || !city || !state || !pincode) {
      showToast('All address fields are required.', 'error');
      return;
    }

    if (!/^\d{6}$/.test(pincode)) {
      showToast('Please enter a valid 6-digit pincode.', 'error');
      return;
    }

    const address = { streetAddress, city, state, pincode };

    try {
      showToast('Saving profile details...', 'info');
      const result = await updateProfile({
        currentUsername: user.username,
        username: user.username,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address,
        bio
      });

      showToast('Profile updated successfully!', 'success');

      // Redirect to home
      setTimeout(() => {
        window.location.href = 'home.html';
      }, 500);
    } catch (err) {
      showToast(err.message || 'Failed to update details.', 'error');
    }
  });

  // Skip handler
  if (btnSkip) {
    btnSkip.addEventListener('click', () => {
      showToast('Redirecting to dashboard...', 'info');
      setTimeout(() => {
        window.location.href = 'home.html';
      }, 500);
    });
  }
});
