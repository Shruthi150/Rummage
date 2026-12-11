import { state, initState } from './home/state.js';
import { initTabRouter, switchTab } from './home/tab-router.js';
import { initSearchFilter, loadListingsFromServer } from './home/search-filter.js';
import { initSwiperDeckControls } from './home/swiper-deck.js';
import { initChatControls } from './home/chat.js';
import { initWishlistManager } from './home/wishlist-manager.js';
import { initModals } from './home/modals.js';
import { initSnakeGame } from './home/snake.js';
import { showToast } from './utils.js';
import { updateProfile, initEmailUpdate, verifyEmailUpdate, logout, saveThemePreference } from './api.js';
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
  initSnakeGame();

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
  const profileEditStreet = document.getElementById('profile-edit-street');
  const profileEditCity = document.getElementById('profile-edit-city');
  const profileEditState = document.getElementById('profile-edit-state');
  const profileEditPincode = document.getElementById('profile-edit-pincode');
  const profileEditBio = document.getElementById('profile-edit-bio');

  function populateProfileForm() {
    if (profileEditName) profileEditName.value = state.user.name || '';
    if (profileEditUsername) profileEditUsername.value = state.user.username || '';
    if (profileEditEmail) profileEditEmail.value = state.user.email || '';
    if (profileEditPhone) profileEditPhone.value = state.user.phone || '';
    if (state.user.address && typeof state.user.address === 'object') {
      if (profileEditStreet) profileEditStreet.value = state.user.address.streetAddress || '';
      if (profileEditCity) profileEditCity.value = state.user.address.city || '';
      if (profileEditState) profileEditState.value = state.user.address.state || '';
      if (profileEditPincode) profileEditPincode.value = state.user.address.pincode || '';
    } else {
      if (profileEditStreet) profileEditStreet.value = state.user.address || '';
    }
    if (profileEditBio) profileEditBio.value = state.user.bio || '';
    
    if (profileAvatarMini) profileAvatarMini.textContent = state.user.name.charAt(0).toUpperCase();
    if (profileAvatar) profileAvatar.textContent = state.user.name.charAt(0).toUpperCase();
    if (profileDisplayName) profileDisplayName.textContent = state.user.name;
    if (profileDisplayUsername) profileDisplayUsername.textContent = `@${state.user.username}`;
    
    // Update custom select display
    if (profileEditState && profileEditState.value) {
      const display = document.getElementById('profile-state-display');
      if (display) display.textContent = profileEditState.value;
      const opts = document.querySelectorAll('#profile-state-options .custom-option');
      opts.forEach(opt => {
        if (opt.getAttribute('data-value') === profileEditState.value) {
          opt.classList.add('selected');
        } else {
          opt.classList.remove('selected');
        }
      });
    }
  }

  populateProfileForm();

  // Custom Dropdown Logic
  const profileStateWrapper = document.getElementById('profile-state-wrapper');
  const profileStateTrigger = document.getElementById('profile-state-trigger');
  const profileStateDisplay = document.getElementById('profile-state-display');
  const profileStateOptions = document.querySelectorAll('#profile-state-options .custom-option');

  if (profileStateTrigger) {
    profileStateTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      profileStateWrapper.classList.toggle('open');
    });
  }

  profileStateOptions.forEach(option => {
    option.addEventListener('click', (e) => {
      e.stopPropagation();
      const value = option.getAttribute('data-value');
      profileStateDisplay.textContent = option.textContent;
      if (profileEditState) profileEditState.value = value;
      profileStateWrapper.classList.remove('open');
      profileStateOptions.forEach(opt => opt.classList.remove('selected'));
      option.classList.add('selected');
    });
  });

  document.addEventListener('click', () => {
    if (profileStateWrapper) profileStateWrapper.classList.remove('open');
  });

  // Bind edit profile form submission
  const formProfileEdit = document.getElementById('form-profile-edit');
  if (formProfileEdit) {
    formProfileEdit.addEventListener('submit', async (e) => {
      e.preventDefault();

      const name = profileEditName.value.trim();
      const username = profileEditUsername.value.trim();
      const email = profileEditEmail.value.trim();
      const phone = profileEditPhone.value.trim();
      const streetAddress = profileEditStreet.value.trim();
      const city = profileEditCity.value.trim();
      const stateVal = profileEditState.value;
      const pincode = profileEditPincode.value.trim();
      const address = { streetAddress, city, state: stateVal, pincode };
      const bio = profileEditBio.value.trim();

      if (!name || !username || !email || !phone) {
        showToast('Name, username, email, and phone number are required.', 'error');
        return;
      }

      const emailChanged = email.toLowerCase() !== state.user.email.toLowerCase();

      try {
        if (emailChanged) {
          showToast('Initiating email update...', 'info');
          await initEmailUpdate(email);
        }

        showToast('Saving profile changes...', 'info');
        const result = await updateProfile({
          currentUsername: state.user.username,
          username,
          name,
          phone,
          address,
          bio
        });

        // Update local state (this will not contain the new email yet if changed)
        state.user = result.user;
        populateProfileForm();
        
        if (emailChanged) {
          const otpModal = document.getElementById('email-update-otp-modal');
          if (otpModal) otpModal.classList.remove('hidden');
        } else {
          showToast('Profile updated successfully!', 'success');
        }
      } catch (err) {
        showToast(err.message || 'Failed to update profile.', 'error');
      }
    });
  }

  const formVerifyEmail = document.getElementById('form-verify-email');
  const otpModal = document.getElementById('email-update-otp-modal');
  const btnCloseOtpModal = document.getElementById('btn-close-email-otp-modal');
  
  if (btnCloseOtpModal) {
    btnCloseOtpModal.addEventListener('click', () => {
      if (otpModal) otpModal.classList.add('hidden');
    });
  }

  if (formVerifyEmail) {
    formVerifyEmail.addEventListener('submit', async (e) => {
      e.preventDefault();
      const codeInput = document.getElementById('email-otp-code');
      const code = codeInput ? codeInput.value.trim() : '';
      if (!code || code.length !== 6) {
        showToast('Please enter the 6-digit code.', 'error');
        return;
      }
      
      try {
        showToast('Verifying email...', 'info');
        const result = await verifyEmailUpdate(code);
        state.user = result.user;
        populateProfileForm();
        if (otpModal) otpModal.classList.add('hidden');
        if (codeInput) codeInput.value = '';
        showToast('Email and profile updated successfully!', 'success');
      } catch (err) {
        showToast(err.message || 'Failed to verify email.', 'error');
      }
    });
  }

  // (Chat intercept removed)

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
