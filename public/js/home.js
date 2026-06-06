import { state, initState } from './home/state.js';
import { initTabRouter, switchTab } from './home/tab-router.js';
import { initSearchFilter, loadListingsFromServer } from './home/search-filter.js';
import { initSwiperDeckControls } from './home/swiper-deck.js';
import { initWishlistManager } from './home/wishlist-manager.js';
import { initModals } from './home/modals.js';
import { showToast } from './utils.js';
import { updateProfile, logout, saveThemePreference } from './api.js';
import { themeReady } from './theme.js';

document.addEventListener('DOMContentLoaded', async () => {
  // 1. Enforce Authentication and Setup Initial State
  await initState();
  
  if (!state.user) {
    window.location.replace('index.html');
    return;
  }

  // Load Swipe HTML template dynamically before initializing submodules
  const panelSwipe = document.getElementById('panel-swipe');
  if (panelSwipe) {
    try {
      const response = await fetch('swipe.html');
      if (response.ok) {
        panelSwipe.innerHTML = await response.text();
      } else {
        console.error('Failed to load swipe.html template');
      }
    } catch (err) {
      console.error('Error fetching swipe.html template:', err);
    }
  }

  // 2. DOM Elements Selection (Startup Specifics)
  const profileAvatarMini = document.getElementById('profile-avatar-mini');
  const profileAvatar = document.getElementById('profile-avatar');
  const profileDisplayName = document.getElementById('profile-display-name');
  const profileDisplayUsername = document.getElementById('profile-display-username');
  const profileDisplayEmail = document.getElementById('profile-display-email');
  const profileDisplayPhone = document.getElementById('profile-display-phone');
  const btnLogout = document.getElementById('btn-logout');
  const themeSwipeInput = document.getElementById('theme-swipe-input');

  // 3. Initialize Modular Sub-systems
  initTabRouter();
  initSearchFilter();
  initSwiperDeckControls();
  initWishlistManager();
  initModals();

  await themeReady;

  /* ==========================================================================
     SWIPING THEME SWITCH BINDING
     ========================================================================== */
  if (themeSwipeInput) {
    const updateThemeToggleFromDocument = () => {
      themeSwipeInput.checked = document.documentElement.getAttribute('data-theme') === 'dark';
    };

    updateThemeToggleFromDocument();

    themeSwipeInput.addEventListener('change', () => {
      const isChecked = themeSwipeInput.checked;
      const newTheme = isChecked ? 'dark' : 'light';
      
      document.documentElement.setAttribute('data-theme', newTheme);
      void saveThemePreference(newTheme).catch(() => {});
      
      showToast(`Switched to ${newTheme} mode!`, 'success');
    });

    window.setTimeout(updateThemeToggleFromDocument, 0);
  }

  // 4. Populate Profile Screen Details and inputs
  const profileEditName = document.getElementById('profile-edit-name');
  const profileEditUsername = document.getElementById('profile-edit-username');
  const profileEditEmail = document.getElementById('profile-edit-email');
  const profileEditPhone = document.getElementById('profile-edit-phone');
  const profileEditAddress = document.getElementById('profile-edit-address');
  const profileEditBio = document.getElementById('profile-edit-bio');

  function populateProfileForm() {
    if (profileEditName) profileEditName.value = state.user.name || '';
    if (profileEditUsername) profileEditUsername.value = state.user.username || '';
    if (profileEditEmail) profileEditEmail.value = state.user.email || '';
    if (profileEditPhone) profileEditPhone.value = state.user.phone || '';
    if (profileEditAddress) profileEditAddress.value = state.user.address || '';
    if (profileEditBio) profileEditBio.value = state.user.bio || '';
    
    if (profileAvatarMini) profileAvatarMini.textContent = state.user.name.charAt(0).toUpperCase();
    if (profileAvatar) profileAvatar.textContent = state.user.name.charAt(0).toUpperCase();
    if (profileDisplayName) profileDisplayName.textContent = state.user.name;
    if (profileDisplayUsername) profileDisplayUsername.textContent = `@${state.user.username}`;
  }

  populateProfileForm();

  // Bind edit profile form submission
  const formProfileEdit = document.getElementById('form-profile-edit');
  if (formProfileEdit) {
    formProfileEdit.addEventListener('submit', async (e) => {
      e.preventDefault();

      const name = profileEditName.value.trim();
      const username = profileEditUsername.value.trim();
      const email = profileEditEmail.value.trim();
      const phone = profileEditPhone.value.trim();
      const address = profileEditAddress.value.trim();
      const bio = profileEditBio.value.trim();

      if (!name || !username || !email || !phone) {
        showToast('Name, username, email, and phone number are required.', 'error');
        return;
      }

      try {
        showToast('Saving profile changes...', 'info');
        const result = await updateProfile({
          currentUsername: state.user.username,
          username,
          name,
          email,
          phone,
          address,
          bio
        });

        // Update local state
        state.user = result.user;
        
        // Re-populate and display success
        populateProfileForm();
        showToast('Profile updated successfully!', 'success');
      } catch (err) {
        showToast(err.message || 'Failed to update profile.', 'error');
      }
    });
  }

  // 5. Bind Click Intercepts for Mockup Chat Panel
  const panelChat = document.getElementById('panel-chat');
  if (panelChat) {
    panelChat.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      showToast('WORK IN PROGRESS, not implemented.', 'info');
    });
  }

  // 6. General Controls Click Listeners
  if (btnLogout) {
    btnLogout.addEventListener('click', async () => {
      try {
        await logout();
      } finally {
        window.location.href = 'index.html';
      }
    });
  }
  
  const logoHomeLink = document.getElementById('logo-home-link');
  if (logoHomeLink) {
    logoHomeLink.addEventListener('click', () => switchTab('home'));
  }
  await loadListingsFromServer();
});
