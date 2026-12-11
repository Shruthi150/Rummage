import { renderFeedListings, renderMyListings } from './search-filter.js';
import { renderWishlist } from './wishlist-manager.js';
import { initializeSwiperDeck } from './swiper-deck.js';
import { loadInbox, stopPolling } from './chat.js';

let navTabs = {};
let panels = {};
let createFabContainer = null;
let swipeFabContainer = null;

/**
 * Binds tab clicks and gets DOM elements
 */
export function initTabRouter() {
  navTabs = {
    home: document.getElementById('nav-tab-home'),
    myListings: document.getElementById('nav-tab-my-listings'),
    wishlist: document.getElementById('nav-tab-wishlist'),
    chat: document.getElementById('nav-tab-chat'),
    profile: document.getElementById('nav-tab-profile')
  };

  panels = {
    home: document.getElementById('panel-home'),
    swipe: document.getElementById('panel-swipe'),
    myListings: document.getElementById('panel-my-listings'),
    wishlist: document.getElementById('panel-wishlist'),
    chat: document.getElementById('panel-chat'),
    profile: document.getElementById('panel-profile')
  };

  createFabContainer = document.getElementById('create-fab-container');
  const fabSwipeTrigger = document.getElementById('fab-swipe-trigger');
  swipeFabContainer = document.getElementById('swipe-fab-container');

  // Bind tab triggers
  if (navTabs.home) navTabs.home.addEventListener('click', () => switchTab('home'));
  if (fabSwipeTrigger) {
    fabSwipeTrigger.addEventListener('click', () => switchTab('swipe'));
  }
  if (navTabs.myListings) navTabs.myListings.addEventListener('click', () => switchTab('myListings'));
  if (navTabs.wishlist) navTabs.wishlist.addEventListener('click', () => switchTab('wishlist'));
  if (navTabs.chat) navTabs.chat.addEventListener('click', () => switchTab('chat'));
  if (navTabs.profile) navTabs.profile.addEventListener('click', () => switchTab('profile'));

  // Restore persisted tab on page load
  const persistedTab = localStorage.getItem('activeTab');
  if (persistedTab && navTabs[persistedTab]) {
    // Use setTimeout to allow DOM to settle before switching
    setTimeout(() => switchTab(persistedTab), 0);
  } else {
    // Default to home if no persisted tab
    setTimeout(() => switchTab('home'), 0);
  }
}

/**
 * Transitions the view to a specific tab panel
 * @param {string} targetTab 
 */
export function switchTab(targetTab) {
  // Hide all panels & tabs
  Object.keys(panels).forEach(key => {
    if (panels[key]) {
      panels[key].classList.add('hidden');
      panels[key].classList.remove('active');
    }
  });

  Object.keys(navTabs).forEach(key => {
    if (navTabs[key]) {
      navTabs[key].classList.remove('active');
    }
  });

  // Show selected panel
  const activePanel = panels[targetTab];
  const activeTabButton = navTabs[targetTab];

  if (activePanel) {
    activePanel.classList.remove('hidden');
    void activePanel.offsetWidth; // Force repaint
    activePanel.classList.add('active');
    if (activeTabButton) {
      activeTabButton.classList.add('active');
    }
    // Restore scroll position for this panel if saved
    const savedScroll = localStorage.getItem(`scroll_${targetTab}`);
    if (savedScroll) {
      activePanel.scrollTop = parseInt(savedScroll, 10);
    }
  }

  // Toggle FAB buttons visibility (immersive Swiper deck mode)
  if (targetTab === 'swipe') {
    if (createFabContainer) createFabContainer.classList.add('hidden');
    if (swipeFabContainer) swipeFabContainer.classList.add('hidden');
    document.body.classList.add('swiping-active');
  } else {
    if (createFabContainer) createFabContainer.classList.remove('hidden');
    if (swipeFabContainer) swipeFabContainer.classList.remove('hidden');
    document.body.classList.remove('swiping-active');
  }

  // Handle chat polling lifecycle
  if (targetTab === 'chat') {
    loadInbox();
  } else {
    stopPolling();
  }

  // Refresh layout arrays
  if (targetTab === 'home') {
    renderFeedListings();
  } else if (targetTab === 'myListings') {
    renderMyListings();
  } else if (targetTab === 'wishlist') {
    renderWishlist();
  } else if (targetTab === 'swipe') {
    initializeSwiperDeck();
  }

  // Persist active tab and scroll position
  localStorage.setItem('activeTab', targetTab);
  if (activePanel) {
    localStorage.setItem(`scroll_${targetTab}`, activePanel.scrollTop);
  }
}


/**
 * Checks if a specific tab panel is currently active
 * @param {string} tabName 
 * @returns {boolean}
 */
export function isTabActive(tabName) {
  return panels[tabName] && panels[tabName].classList.contains('active');
}
