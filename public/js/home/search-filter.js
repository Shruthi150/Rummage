import { state, listingIcons } from './state.js';
import { getListings, contactSeller, deleteListing } from '../api.js';
import { showToast } from '../utils.js';
import { initializeSwiperDeck } from './swiper-deck.js';
import { openDetailModal, promptContactWarning } from './modals.js';
import { removeFromWishlist } from './wishlist-manager.js';
import { switchTab } from './tab-router.js';
import { openConversation } from './chat.js';

let searchInput = null;
let categoryFilterList = null;
let swipeCategoryFilterList = null;
let searchResultsCount = null;
let feedGrid = null;
let myListingsGrid = null;
let mySoldListingsGrid = null;
let pincodeToggle = null;
let stateFilterInput = null;

/**
 * Initializes DOM elements and registers listeners for search and category lists
 */
export function initSearchFilter() {
  searchInput = document.getElementById('search-input');
  categoryFilterList = document.getElementById('category-filter-list');
  swipeCategoryFilterList = document.getElementById('swipe-category-filter-list');
  searchResultsCount = document.getElementById('search-results-count');
  feedGrid = document.getElementById('listings-feed-grid');
  myListingsGrid = document.getElementById('my-listings-grid');
  mySoldListingsGrid = document.getElementById('my-sold-listings-grid');

  // Search input change handler
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      state.searchFilter = e.target.value;
      
      // Automatically select 'All' and show listings grid if user searches without active category
      if (state.categoryFilter === null && state.searchFilter.trim() !== '') {
        state.categoryFilter = 'All';
        const allBtn = categoryFilterList ? categoryFilterList.querySelector('[data-category="All"]') : null;
        if (allBtn) allBtn.classList.add('active');
        const resultsSection = document.getElementById('listings-results-section');
        if (resultsSection) resultsSection.classList.remove('hidden');
      }
      
      renderFeedListings();
      
      // Scroll to results section when searching
      const resultsSection = document.getElementById('listings-results-section');
      if (resultsSection && state.searchFilter.trim() !== '') {
        resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }

  const btnBackToSearch = document.getElementById('btn-back-to-search');
  if (btnBackToSearch) {
    btnBackToSearch.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Pincode toggle handler
  pincodeToggle = document.getElementById('toggle-pincode-filter');
  if (pincodeToggle) {
    pincodeToggle.addEventListener('change', () => {
      loadListingsFromServer();
    });
  }

  // State filter dropdown handler
  const filterStateWrapper = document.getElementById('filter-state-wrapper');
  const filterStateTrigger = document.getElementById('filter-state-trigger');
  const filterStateDisplay = document.getElementById('filter-state-display');
  const filterStateOptions = document.querySelectorAll('#filter-state-options .custom-option');
  stateFilterInput = document.getElementById('filter-state');

  if (filterStateTrigger) {
    filterStateTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      filterStateWrapper.classList.toggle('open');
    });
  }

  filterStateOptions.forEach(option => {
    option.addEventListener('click', (e) => {
      e.stopPropagation();
      const value = option.getAttribute('data-value');
      filterStateDisplay.textContent = option.textContent;
      if (stateFilterInput) stateFilterInput.value = value;
      filterStateWrapper.classList.remove('open');
      filterStateOptions.forEach(opt => opt.classList.remove('selected'));
      option.classList.add('selected');
      
      // Reload listings
      loadListingsFromServer();
    });
  });

  document.addEventListener('click', () => {
    if (filterStateWrapper) filterStateWrapper.classList.remove('open');
  });

  // Sort filter dropdown handler
  const sortFilterWrapper = document.getElementById('sort-filter-wrapper');
  const sortFilterTrigger = document.getElementById('sort-filter-trigger');
  const sortFilterDisplay = document.getElementById('sort-filter-display');
  const sortFilterOptions = document.querySelectorAll('#sort-filter-options .custom-option');

  if (sortFilterTrigger) {
    sortFilterTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      sortFilterWrapper.classList.toggle('open');
    });
  }

  sortFilterOptions.forEach(option => {
    option.addEventListener('click', (e) => {
      e.stopPropagation();
      const value = option.getAttribute('data-value');
      sortFilterDisplay.textContent = 'Sort: ' + option.textContent.split(': ')[1];
      state.sortFilter = value;
      sortFilterWrapper.classList.remove('open');
      sortFilterOptions.forEach(opt => opt.classList.remove('active'));
      option.classList.add('active');
      
      // Reload listings to reflect new sort
      renderFeedListings();
    });
  });

  document.addEventListener('click', () => {
    if (sortFilterWrapper) sortFilterWrapper.classList.remove('open');
  });

  // Home view categories list click handler (Vertical Categories)
  if (categoryFilterList) {
    categoryFilterList.addEventListener('click', (e) => {
      const btn = e.target.closest('.category-box');
      if (!btn) return;

      categoryFilterList.querySelectorAll('.category-box').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      state.categoryFilter = btn.getAttribute('data-category');

      // Show listings results section upon clicking a category
      const resultsSection = document.getElementById('listings-results-section');
      if (resultsSection) {
        resultsSection.classList.remove('hidden');
        resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }

      renderFeedListings();
    });
  }

  // Swipe view categories bar handler (filters swipe cards specifically)
  if (swipeCategoryFilterList) {
    swipeCategoryFilterList.addEventListener('click', (e) => {
      const btn = e.target.closest('.category-box');
      if (!btn) return;

      swipeCategoryFilterList.querySelectorAll('.category-box').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      state.swipeCategoryFilter = btn.getAttribute('data-category');
      initializeSwiperDeck();
    });
  }
}

/**
 * Loads the listings pool from the API server and populates feed cards
 */
export async function loadListingsFromServer() {
  state.listingsLoading = true;
  state.listingsLoadError = '';
  renderFeedListings();

  try {
    const isPincodeFilterActive = pincodeToggle && pincodeToggle.checked;
    const userPincode = state.user?.address?.pincode;
    const pincodeParam = isPincodeFilterActive && userPincode ? userPincode : undefined;
    
    const selectedState = stateFilterInput ? stateFilterInput.value : '';
    const stateParam = selectedState !== '' ? selectedState : undefined;

    const result = await getListings(pincodeParam, stateParam);
    state.listings = Array.isArray(result.listings) ? result.listings : [];
    state.listingsLoading = false;
    state.listingsLoadError = '';

    renderFeedListings();
    renderMyListings();
    initializeSwiperDeck();
  } catch (err) {
    console.error('Failed to retrieve listings database:', err);
    state.listingsLoading = false;
    state.listingsLoadError = err.message || 'Failed to load listings.';
    state.listings = [];
    renderFeedListings();
    showToast(state.listingsLoadError, 'error');
  }
}

function normalizeText(value) {
  return String(value || '').toLowerCase();
}

export function matchesCategory(itemCategory, filterCategory) {
  if (filterCategory === 'All') return true;
  return normalizeText(itemCategory) === normalizeText(filterCategory);
}

function filterFeedListings() {
  const query = normalizeText(state.searchFilter);
  const filtered = state.listings.filter(item => {
    if (item.status === 'sold' || item.status === 'deleted') return false;
    
    const matchSearch = !query ||
      normalizeText(item.name).includes(query) ||
      normalizeText(item.desc).includes(query) ||
      normalizeText(item.category).includes(query);

    const matchCategory = matchesCategory(item.category, state.categoryFilter);
    return matchSearch && matchCategory;
  });

  return filtered.sort((a, b) => {
    switch (state.sortFilter) {
      case 'date-desc':
        return (b.id || 0) - (a.id || 0);
      case 'date-asc':
        return (a.id || 0) - (b.id || 0);
      case 'price-asc':
      case 'price-desc': {
        const pA = parseFloat(String(a.price).replace(/[^\d.]/g, '')) || 0;
        const pB = parseFloat(String(b.price).replace(/[^\d.]/g, '')) || 0;
        return state.sortFilter === 'price-asc' ? pA - pB : pB - pA;
      }
      case 'pop-desc':
      case 'pop-asc': {
        const wA = a.wishlistCount || 0;
        const wB = b.wishlistCount || 0;
        return state.sortFilter === 'pop-asc' ? wA - wB : wB - wA;
      }
      case 'cond-desc':
      case 'cond-asc': {
        const w = { 'new': 6, 'like new': 5, 'excellent': 4, 'good': 3, 'fair': 2, 'poor': 1 };
        const cA = w[normalizeText(a.condition)] || 0;
        const cB = w[normalizeText(b.condition)] || 0;
        return state.sortFilter === 'cond-asc' ? cA - cB : cB - cA;
      }
      default:
        return 0;
    }
  });
}

/**
 * Dynamically creates HTML element representing a single listing card
 * @param {object} item - Listing model
 * @param {number} index - Render delay index
 * @param {boolean} isWishlist - Optional indicator for wishlist remove buttons
 * @returns {HTMLDivElement} Card element
 */
export function createListingCard(item, index = 0, isWishlist = false) {
  const card = document.createElement('div');
  card.className = 'listing-feed-card';
  card.style.animationDelay = `${Math.min(index * 0.04, 0.6)}s`;
  
  // Prevent modal triggering when clicking the wishlist remove button
  card.addEventListener('click', (e) => {
    if (e.target.closest('.unsave-wishlist-btn')) return;
    openDetailModal(item);
  });

  let wishlistUnsaveBtnHtml = '';
  if (isWishlist) {
    wishlistUnsaveBtnHtml = `
      <button class="unsave-wishlist-btn" aria-label="Remove from wishlist">Remove &times;</button>
    `;
  }

  const creationDate = item.id ? new Date(item.id).toLocaleDateString() : 'Unknown Date';
  const locationText = item.location ? `${item.location} - Pincode: ${item.sellerPincode || 'Unknown'}` : 'Location Unknown';

  let interestedHtml = '';
  if (state.user && state.user.username === item.seller && item.contactedBy && item.contactedBy.length > 0) {
    const names = item.contactedBy.map(u => `@${u}`).join(', ');
    interestedHtml = `
      <div style="margin-top: 8px; font-size: 0.85rem; color: var(--accent-violet); padding: 6px; background: var(--bg-secondary); border-radius: 6px;">
        <strong>Interested:</strong> ${names}
      </div>
    `;
  }

  let actionButtonsHtml = '';
  if (state.user && state.user.username === item.seller) {
    actionButtonsHtml = `
      <button class="modal-btn seller-edit-btn secondary-color" style="padding: 0.5rem 1rem; font-size: 0.85rem; border-radius: 6px; border: none;">Edit</button>
      <button class="modal-btn seller-delete-btn" style="padding: 0.5rem 1rem; font-size: 0.85rem; border-radius: 6px; background: #ef4444; color: white; border: none;">Delete</button>
      <button class="modal-btn seller-sold-btn success-color" style="padding: 0.5rem 1rem; font-size: 0.85rem; border-radius: 6px;">Sold</button>
    `;
  } else {
    actionButtonsHtml = `
      <button class="modal-btn feed-contact-btn" style="padding: 0.5rem 1rem; font-size: 0.85rem; border-radius: 6px;">Contact</button>
      <button class="modal-btn feed-chat-btn secondary-color" style="padding: 0.5rem 1rem; font-size: 0.85rem; border-radius: 6px;">Chat</button>
    `;
  }

  card.innerHTML = `
    <div class="listing-card-icon-wrapper ${item.colorClass || 'color-violet'}">
      ${item.svg || listingIcons[0]}
    </div>
    <div class="listing-card-body">
      <div class="listing-card-header">
        <h4>${item.name || 'Untitled Item'}</h4>
        <span class="listing-price-tag" style="font-size: 1.2rem; font-weight: 800;">${item.price || 'Rs 0'}</span>
      </div>
      <div style="font-size: 0.8rem; color: var(--text-tertiary); margin-bottom: 8px;">Listed on ${creationDate}</div>
      <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 8px;">
        <span class="listing-tag category-tag">${item.category || 'Misc'}</span>
        <span class="listing-tag condition-tag">${item.condition || 'Unknown'}</span>
      </div>
      <p class="listing-desc">${item.desc || 'No description provided.'}</p>
      
      <div class="listing-seller" style="margin-top: 8px;">
        <div style="font-weight: 700; color: var(--text-secondary);">Listed by @${item.seller || 'unknown'}</div>
        <div style="font-size: 0.8rem; color: var(--text-tertiary); margin-top: 2px;">📍 ${locationText}</div>
      </div>
      ${item.status === 'sold' ? `<div style="margin-top: 8px; font-weight: bold; color: var(--success-color);">Sold to: @${item.soldTo || 'Unknown'}</div>` : ''}
      ${interestedHtml}
      
      <div class="listing-actions" style="display: flex; gap: 8px; margin-top: 10px;">
        ${actionButtonsHtml}
      </div>
      ${wishlistUnsaveBtnHtml}
    </div>
  `;

  if (isWishlist) {
    const unsaveBtn = card.querySelector('.unsave-wishlist-btn');
    if (unsaveBtn) {
      unsaveBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        removeFromWishlist(item.id);
      });
    }
  }

  const deleteBtn = card.querySelector('.seller-delete-btn');
  if (deleteBtn) {
    deleteBtn.addEventListener('click', async (e) => {
      e.stopPropagation();
      if (window.openDeleteModal) {
        window.openDeleteModal(item);
      }
    });
  }

  const editBtn = card.querySelector('.seller-edit-btn');
  if (editBtn) {
    editBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (window.openEditModal) {
        window.openEditModal(item);
      }
    });
  }

  const soldBtn = card.querySelector('.seller-sold-btn');
  if (soldBtn) {
    soldBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      // Import dynamically to avoid circular dependencies if any, or call a function from modals.js
      window.openSoldModal(item);
    });
  }

  // Bind Contact User Button
  const contactBtn = card.querySelector('.feed-contact-btn');
  if (contactBtn) {
    contactBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      promptContactWarning(item.id, contactBtn);
    });
  }

  // Bind Chat Button
  const chatBtn = card.querySelector('.feed-chat-btn');
  if (chatBtn) {
    chatBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (item.seller === state.user.username) {
        showToast("You cannot chat with yourself.", 'info');
        return;
      }
      switchTab('chat');
      openConversation(item.seller);
    });
  }

  return card;
}

export function renderLoadingSkeleton(container, count = 6) {
  if (!container) return;
  container.innerHTML = '';
  const fragment = document.createDocumentFragment();
  for (let i = 0; i < count; i++) {
    const skeleton = document.createElement('div');
    skeleton.className = 'listing-skeleton-card';
    skeleton.innerHTML = `
      <div class="skeleton-icon shimmer"></div>
      <div class="skeleton-body">
        <div class="skeleton-line shimmer" style="width: 70%"></div>
        <div class="skeleton-line shimmer short"></div>
        <div class="skeleton-line shimmer"></div>
      </div>
    `;
    fragment.appendChild(skeleton);
  }
  container.appendChild(fragment);
}

export function renderListingsGrid(container, items, emptyMessage, isWishlist = false) {
  if (!container) return;
  container.innerHTML = '';
  if (items.length === 0) {
    container.innerHTML = `<div class="empty-feed"><p>${emptyMessage}</p></div>`;
    return;
  }
  const fragment = document.createDocumentFragment();
  items.forEach((item, index) => fragment.appendChild(createListingCard(item, index, isWishlist)));
  container.appendChild(fragment);
}

/**
 * 1. Home Tab - Render Feed listings inside listings-feed-grid
 */
export function renderFeedListings() {
  const resultsSection = document.getElementById('listings-results-section');
  if (state.categoryFilter === null) {
    if (resultsSection) resultsSection.classList.add('hidden');
    return;
  } else {
    if (resultsSection) resultsSection.classList.remove('hidden');
  }

  // Dynamic title based on category selected
  const feedResultsTitle = document.getElementById('feed-results-title');
  if (feedResultsTitle) {
    feedResultsTitle.textContent = state.categoryFilter === 'All' 
      ? '✦ All Active Listings' 
      : `✦ Active Listings: ${state.categoryFilter}`;
  }

  if (state.listingsLoading) {
    if (searchResultsCount) searchResultsCount.textContent = 'Digging up treasures...';
    renderLoadingSkeleton(feedGrid, 6);
    return;
  }

  if (state.listingsLoadError) {
    if (searchResultsCount) searchResultsCount.textContent = 'Could not load listings';
    if (feedGrid) {
      feedGrid.innerHTML = `
        <div class="empty-feed error-feed">
          <p>${state.listingsLoadError}</p>
          <button type="button" class="retry-btn" id="btn-retry-listings">Try Again</button>
        </div>
      `;
      document.getElementById('btn-retry-listings')?.addEventListener('click', loadListingsFromServer);
    }
    return;
  }

  const filtered = filterFeedListings();
  if (searchResultsCount) {
    searchResultsCount.textContent = filtered.length
      ? `Showing ${filtered.length} treasure${filtered.length === 1 ? '' : 's'} matching filters`
      : 'No treasures match your filters yet';
  }
  
  const podiumContainer = document.getElementById('podium-container');
  if (state.categoryFilter !== null && filtered.length > 0) {
    const sortedForPodium = [...filtered].sort((a, b) => (b.wishlistCount || 0) - (a.wishlistCount || 0)).slice(0, 3);
    renderPodium(podiumContainer, sortedForPodium);
  } else {
    if (podiumContainer) {
      podiumContainer.classList.add('hidden');
      podiumContainer.innerHTML = '';
    }
  }

  renderListingsGrid(
    feedGrid,
    filtered,
    'No listings matched your criteria. Try another keyword or browse different categories!'
  );
  
  const btnBackToSearch = document.getElementById('btn-back-to-search');
  if (btnBackToSearch) {
    if (filtered.length > 3) {
      btnBackToSearch.classList.remove('hidden');
    } else {
      btnBackToSearch.classList.add('hidden');
    }
  }
}

function renderPodium(container, items) {
  if (!container) return;
  if (!items || items.length === 0) {
    container.classList.add('hidden');
    container.innerHTML = '';
    return;
  }
  container.classList.remove('hidden');
  
  const createItem = (item, rank) => {
    if (!item) return '<div class="podium-placeholder"></div>';
    const height = rank === 1 ? '160px' : rank === 2 ? '130px' : '100px';
    const color = rank === 1 ? '#ffd700' : rank === 2 ? '#c0c0c0' : '#cd7f32';
    const wc = item.wishlistCount || 0;
    return `
      <div class="podium-item rank-${rank}" data-id="${item.id}">
        <div class="podium-card">
          <div class="podium-icon-wrapper ${item.colorClass || 'color-violet'}">
            ${item.svg || ''}
          </div>
          <div class="podium-title" title="${item.name.replace(/"/g, '&quot;')}">${item.name}</div>
          <div class="podium-wishlist">❤️ ${wc} ${wc === 1 ? 'wishlist' : 'wishlists'}</div>
        </div>
        <div class="podium-block" style="background: ${color}; height: ${height};">
          ${rank}
        </div>
      </div>
    `;
  };

  container.innerHTML = `
    <div style="text-align: center; margin-bottom: 1rem;">
      <h4 style="font-family: 'Bungee', cursive; color: var(--accent-violet);">Top Picks in ${state.categoryFilter === 'All' ? 'Everything' : state.categoryFilter}</h4>
    </div>
    <div class="podium-wrapper">
      ${createItem(items[1], 2)}
      ${createItem(items[0], 1)}
      ${createItem(items[2], 3)}
    </div>
  `;

  
  // Attach listeners
  container.querySelectorAll('.podium-item').forEach(el => {
    el.addEventListener('click', () => {
      const id = el.getAttribute('data-id');
      const item = state.listings.find(l => l.id == id);
      if (item) openDetailModal(item);
    });
  });
}

/**
 * 2. My Listings Tab - Render user owned listings inside my-listings-grid
 */
export function renderMyListings() {
  if (state.listingsLoading) {
    renderLoadingSkeleton(myListingsGrid, 3);
    if (mySoldListingsGrid) renderLoadingSkeleton(mySoldListingsGrid, 3);
    return;
  }

  const myItems = state.listings.filter(item => item.seller === state.user.username);
  const myActiveItems = myItems.filter(item => item.status !== 'sold' && item.status !== 'deleted');
  const mySoldItems = myItems.filter(item => item.status === 'sold');

  renderListingsGrid(
    myListingsGrid,
    myActiveItems,
    "You haven't listed any items for sale yet. Click the '+' button in the bottom right corner to list one!"
  );
  
  if (mySoldListingsGrid) {
    renderListingsGrid(
      mySoldListingsGrid,
      mySoldItems,
      "You haven't sold any items yet. Keep at it!"
    );
  }
}
