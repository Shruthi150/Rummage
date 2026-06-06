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

  // Submit form handler
  detailsForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const address = detailsForm.elements['address'].value.trim();
    const bio = detailsForm.elements['bio'].value.trim();

    if (!address) {
      showToast('Address is required.', 'error');
      return;
    }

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
