import { state, listingIcons } from './state.js';
import { getListings } from '../api.js';
import { showToast } from '../utils.js';
import { initializeSwiperDeck } from './swiper-deck.js';
import { openDetailModal } from './modals.js';
import { removeFromWishlist } from './wishlist-manager.js';

let searchInput = null;
let categoryFilterList = null;
let swipeCategoryFilterList = null;
let searchResultsCount = null;
let feedGrid = null;
let myListingsGrid = null;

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
    });
  }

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
    const result = await getListings();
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
  return state.listings.filter(item => {
    const matchSearch = !query ||
      normalizeText(item.name).includes(query) ||
      normalizeText(item.desc).includes(query) ||
      normalizeText(item.category).includes(query);

    const matchCategory = matchesCategory(item.category, state.categoryFilter);
    return matchSearch && matchCategory;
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

  card.innerHTML = `
    <div class="listing-card-icon-wrapper ${item.colorClass || 'color-violet'}">
      ${item.svg || listingIcons[0]}
    </div>
    <div class="listing-card-body">
      <div class="listing-card-header">
        <h4>${item.name || 'Untitled Item'}</h4>
        <span class="listing-price-tag">${item.price || '$0'}</span>
      </div>
      <span class="listing-tag category-tag">${item.category || 'Misc'}</span>
      <span class="listing-tag condition-tag">${item.condition || 'Unknown'}</span>
      <p class="listing-desc">${item.desc || 'No description provided.'}</p>
      <div class="listing-seller">Listed by @${item.seller || 'unknown'}</div>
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

  renderListingsGrid(
    feedGrid,
    filtered,
    'No listings matched your criteria. Try another keyword or browse different categories!'
  );
}

/**
 * 2. My Listings Tab - Render user owned listings inside my-listings-grid
 */
export function renderMyListings() {
  if (state.listingsLoading) {
    renderLoadingSkeleton(myListingsGrid, 3);
    return;
  }

  const myItems = state.listings.filter(item => item.seller === state.user.username);
  renderListingsGrid(
    myListingsGrid,
    myItems,
    "You haven't listed any items for sale yet. Click the '+' button in the bottom right corner to list one!"
  );
}
