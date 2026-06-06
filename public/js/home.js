import { getCurrentUser, logout, showToast } from './utils.js';
import { getListings, createListing } from './api.js';

const listingIcons = [
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="1"/><path d="M17 7l-3.5 6.5"/></svg>`,
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="12" cy="12" r="4"/></svg>`,
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`,
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><rect x="6" y="4" width="12" height="7" rx="1"/><circle cx="12" cy="18" r="1.5"/></svg>`,
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v6"/><path d="M6 8h12l-2 10H8L6 8Z"/><path d="M12 18v3"/><path d="M8 21h8"/></svg>`,
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="9" width="20" height="6" rx="3"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/></svg>`
];

// Global listings pool loaded from server
let listings = [];
let listingsLoading = false;
let listingsLoadError = '';

// Wishlist state
let wishlist = [];
let WISHLIST_KEY = '';

// Active filter states
let searchFilter = '';
let categoryFilter = 'All';      // Home Tab category filter
let swipeCategoryFilter = 'All'; // Swipe Tab category filter

// Swipe deck pool state variables
let swiperDeckItems = [];
let swiperIndex = 0;

document.addEventListener('DOMContentLoaded', async () => {
  // 1. Enforce Authentication
  const user = getCurrentUser();
  if (!user) {
    window.location.replace('index.html');
    return;
  }

  // Load wishlist from local storage
  WISHLIST_KEY = `rummage_wishlist_${user.username}`;
  wishlist = JSON.parse(localStorage.getItem(WISHLIST_KEY) || '[]');

  // DOM Elements - Profile Header
  const profileAvatarMini = document.getElementById('profile-avatar-mini');
  const homeWelcomeTitle = document.getElementById('home-welcome-title');
  const profileAvatar = document.getElementById('profile-avatar');
  const profileDisplayName = document.getElementById('profile-display-name');
  const profileDisplayUsername = document.getElementById('profile-display-username');
  const profileDisplayEmail = document.getElementById('profile-display-email');
  const profileDisplayPhone = document.getElementById('profile-display-phone');
  const btnLogout = document.getElementById('btn-logout');

  // DOM Elements - Navigation Tabs
  const navTabs = {
    home: document.getElementById('nav-tab-home'),
    swipe: document.getElementById('nav-tab-swipe'),
    myListings: document.getElementById('nav-tab-my-listings'),
    wishlist: document.getElementById('nav-tab-wishlist'),
    profile: document.getElementById('nav-tab-profile')
  };

  const panels = {
    home: document.getElementById('panel-home'),
    swipe: document.getElementById('panel-swipe'),
    myListings: document.getElementById('panel-my-listings'),
    wishlist: document.getElementById('panel-wishlist'),
    profile: document.getElementById('panel-profile')
  };

  // DOM Elements - Search & Filters
  const searchInput = document.getElementById('search-input');
  const categoryFilterList = document.getElementById('category-filter-list');
  const searchResultsCount = document.getElementById('search-results-count');

  // DOM Elements - Feed Grids
  const feedGrid = document.getElementById('listings-feed-grid');
  const myListingsGrid = document.getElementById('my-listings-grid');
  const wishlistGrid = document.getElementById('wishlist-grid');

  // DOM Elements - Swiper Deck
  const swipeCardDeck = document.getElementById('swipe-card-deck');
  const swipeCategoryFilterList = document.getElementById('swipe-category-filter-list');
  const btnSwipeLeft = document.getElementById('btn-swipe-left');
  const btnSwipeRight = document.getElementById('btn-swipe-right');
  const overlaySkip = document.getElementById('swipe-overlay-skip');
  const overlayKeep = document.getElementById('swipe-overlay-keep');
  const swiperEmptyState = document.getElementById('swiper-empty-state');
  const btnResetSwiper = document.getElementById('btn-reset-swiper');
  const btnStopSwiping = document.getElementById('btn-stop-swiping');

  // DOM Elements - Create Listing Form & Modal
  const fabCreateListing = document.getElementById('fab-create-listing');
  const listModal = document.getElementById('listing-modal');
  const btnCloseListModal = document.getElementById('btn-close-list-modal');
  const createListingForm = document.getElementById('form-create-listing');

  // DOM Elements - View Details Modal
  const detailModal = document.getElementById('detail-modal');
  const btnCloseDetailModal = document.getElementById('btn-close-detail-modal');
  const detailItemTitle = document.getElementById('detail-item-title');
  const detailItemIconWrapper = document.getElementById('detail-item-icon-wrapper');
  const detailItemCategory = document.getElementById('detail-item-category');
  const detailItemCondition = document.getElementById('detail-item-condition');
  const detailItemPrice = document.getElementById('detail-item-price');
  const detailItemSeller = document.getElementById('detail-item-seller');
  const detailItemDesc = document.getElementById('detail-item-desc');
  const btnDetailAddWishlist = document.getElementById('btn-detail-add-wishlist');

  // DOM Elements - Custom sliding theme switch
  const themeSwipeInput = document.getElementById('theme-swipe-input');

  /* ==========================================================================
     SWIPING THEME SWITCH BINDING
     ========================================================================== */
  
  // Set initial sliding checkbox state matching current document attribute
  const initialTheme = document.documentElement.getAttribute('data-theme') || 'light';
  themeSwipeInput.checked = (initialTheme === 'dark');

  // Watch for theme switch slides
  themeSwipeInput.addEventListener('change', () => {
    const isChecked = themeSwipeInput.checked;
    const newTheme = isChecked ? 'dark' : 'light';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('rummage_theme', newTheme);
    
    showToast(`Switched to ${newTheme} mode!`, 'success');
  });

  // Populate profile info details
  profileAvatarMini.textContent = user.name.charAt(0).toUpperCase();
  profileAvatar.textContent = user.name.charAt(0).toUpperCase();
  profileDisplayName.textContent = user.name;
  profileDisplayUsername.textContent = `@${user.username}`;
  profileDisplayEmail.textContent = user.email;
  profileDisplayPhone.textContent = user.phone;

  // Bind logout and links
  btnLogout.addEventListener('click', () => logout());
  document.getElementById('logo-home-link').addEventListener('click', () => switchTab('home'));


  /* ==========================================================================
     FETCHING DATA FROM SERVER API
     ========================================================================== */

  async function loadListingsFromServer() {
    listingsLoading = true;
    listingsLoadError = '';
    renderFeedListings();

    try {
      const result = await getListings();
      listings = Array.isArray(result.listings) ? result.listings : [];
      listingsLoading = false;
      listingsLoadError = '';

      renderFeedListings();
      renderMyListings();
      initializeSwiperDeck();
    } catch (err) {
      console.error('Failed to retrieve listings database:', err);
      listingsLoading = false;
      listingsLoadError = err.message || 'Failed to load listings.';
      listings = [];
      renderFeedListings();
      showToast(listingsLoadError, 'error');
    }
  }


  /* ==========================================================================
     TAB PANEL ROUTING
     ========================================================================== */

  function switchTab(targetTab) {
    // Hide all panels & tabs
    Object.keys(panels).forEach(key => {
      panels[key].classList.add('hidden');
      panels[key].classList.remove('active');
    });

    Object.keys(navTabs).forEach(key => {
      navTabs[key].classList.remove('active');
    });

    // Show selected panel
    const activePanel = panels[targetTab];
    const activeTabButton = navTabs[targetTab];

    if (activePanel && activeTabButton) {
      activePanel.classList.remove('hidden');
      void activePanel.offsetWidth; // Force repaint
      activePanel.classList.add('active');
      activeTabButton.classList.add('active');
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
  }

  // Bind tab triggers
  navTabs.home.addEventListener('click', () => switchTab('home'));
  navTabs.swipe.addEventListener('click', () => switchTab('swipe'));
  navTabs.myListings.addEventListener('click', () => switchTab('myListings'));
  navTabs.wishlist.addEventListener('click', () => switchTab('wishlist'));
  navTabs.profile.addEventListener('click', () => switchTab('profile'));


  /* ==========================================================================
     SEARCH & CATEGORY FILTERS
     ========================================================================== */

  function normalizeText(value) {
    return String(value || '').toLowerCase();
  }

  function matchesCategory(itemCategory, filterCategory) {
    if (filterCategory === 'All') return true;
    return normalizeText(itemCategory) === normalizeText(filterCategory);
  }

  function filterFeedListings() {
    const query = normalizeText(searchFilter);
    return listings.filter(item => {
      const matchSearch = !query ||
        normalizeText(item.name).includes(query) ||
        normalizeText(item.desc).includes(query) ||
        normalizeText(item.category).includes(query);

      const matchCategory = matchesCategory(item.category, categoryFilter);
      return matchSearch && matchCategory;
    });
  }

  function createListingCard(item, index = 0) {
    const card = document.createElement('div');
    card.className = 'listing-feed-card';
    card.style.animationDelay = `${Math.min(index * 0.04, 0.6)}s`;
    card.addEventListener('click', () => openDetailModal(item));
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
      </div>
    `;
    return card;
  }

  function renderLoadingSkeleton(container, count = 6) {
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

  function renderListingsGrid(container, items, emptyMessage) {
    container.innerHTML = '';
    if (items.length === 0) {
      container.innerHTML = `<div class="empty-feed"><p>${emptyMessage}</p></div>`;
      return;
    }
    const fragment = document.createDocumentFragment();
    items.forEach((item, index) => fragment.appendChild(createListingCard(item, index)));
    container.appendChild(fragment);
  }

  // Search input change handler
  searchInput.addEventListener('input', (e) => {
    searchFilter = e.target.value;
    renderFeedListings();
  });

  // Home view categories bar handler
  categoryFilterList.addEventListener('click', (e) => {
    const btn = e.target.closest('.cat-btn');
    if (!btn) return;

    categoryFilterList.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    categoryFilter = btn.getAttribute('data-category');
    renderFeedListings();
  });

  // Swipe view categories bar handler (filters swipe cards specifically)
  swipeCategoryFilterList.addEventListener('click', (e) => {
    const btn = e.target.closest('.cat-btn');
    if (!btn) return;

    swipeCategoryFilterList.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    swipeCategoryFilter = btn.getAttribute('data-category');
    initializeSwiperDeck();
  });


  /* ==========================================================================
     RENDER LISTINGS ON PANELS
     ========================================================================== */

  // 1. Home tab active list grid
  function renderFeedListings() {
    if (listingsLoading) {
      searchResultsCount.textContent = 'Digging up treasures...';
      renderLoadingSkeleton(feedGrid, 6);
      return;
    }

    if (listingsLoadError) {
      searchResultsCount.textContent = 'Could not load listings';
      feedGrid.innerHTML = `
        <div class="empty-feed error-feed">
          <p>${listingsLoadError}</p>
          <button type="button" class="retry-btn" id="btn-retry-listings">Try Again</button>
        </div>
      `;
      document.getElementById('btn-retry-listings')?.addEventListener('click', loadListingsFromServer);
      return;
    }

    const filtered = filterFeedListings();
    searchResultsCount.textContent = filtered.length
      ? `Showing ${filtered.length} treasure${filtered.length === 1 ? '' : 's'} matching filters`
      : 'No treasures match your filters yet';

    renderListingsGrid(
      feedGrid,
      filtered,
      'No listings matched your criteria. Try another keyword or browse different categories!'
    );
  }

  // 2. User's Own Listings
  function renderMyListings() {
    if (listingsLoading) {
      renderLoadingSkeleton(myListingsGrid, 3);
      return;
    }

    const myItems = listings.filter(item => item.seller === user.username);
    renderListingsGrid(
      myListingsGrid,
      myItems,
      'You haven\'t listed any items for sale yet. Click the "+" button in the bottom right corner to list one!'
    );
  }

  // 3. User's Wish List Grid
  function renderWishlist() {
    renderListingsGrid(
      wishlistGrid,
      wishlist,
      'Your wish list is empty! Go to Rummage Swipe or click items to save them here.'
    );
  }


  /* ==========================================================================
     TINDER SWIPER CARD stack CONTROLLER
     ========================================================================== */

  // Load the Swipe card stack pool matching Swipe filters
  function initializeSwiperDeck() {
    const wishlistIds = wishlist.map(w => w.id);
    
    // Filter by swipe category selection
    swiperDeckItems = listings.filter(item => {
      const categoryMatch = matchesCategory(item.category, swipeCategoryFilter);
      const notInWishlist = !wishlistIds.includes(item.id);
      const notOwnItem = item.seller !== user.username;
      return categoryMatch && notInWishlist && notOwnItem;
    });

    swiperIndex = 0;
    renderSwiperCards();
  }

  function renderSwiperCards() {
    const oldCards = swipeCardDeck.querySelectorAll('.swipe-card-item');
    oldCards.forEach(c => c.remove());

    if (swiperIndex >= swiperDeckItems.length) {
      swiperEmptyState.classList.remove('hidden');
      return;
    }

    swiperEmptyState.classList.add('hidden');

    // Layer up to 3 cards
    const maxCards = Math.min(3, swiperDeckItems.length - swiperIndex);
    
    for (let i = maxCards - 1; i >= 0; i--) {
      const itemIndex = swiperIndex + i;
      const item = swiperDeckItems[itemIndex];
      
      const card = document.createElement('div');
      card.className = 'swipe-card-item';
      
      card.innerHTML = `
        <div class="swipe-card-top">
          <div class="swipe-icon-box ${item.colorClass}">
            ${item.svg}
          </div>
          <div class="swipe-card-info-header">
            <span class="item-cat-badge">${item.category}</span>
            <h4>${item.name}</h4>
            <span class="swipe-price-tag">${item.price}</span>
          </div>
        </div>
        <span class="listing-tag condition-tag" style="width: fit-content">${item.condition}</span>
        <p class="swipe-card-desc">${item.desc}</p>
        <div class="swipe-card-actions">
          <button class="swipe-action-btn details-btn">View Details</button>
          <button class="swipe-action-btn wish-btn">Save</button>
        </div>
      `;

      // Card details trigger
      card.querySelector('.details-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        openDetailModal(item);
      });

      // Card direct like trigger
      card.querySelector('.wish-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        likeTopCard();
      });

      // Drag event binding on the frontmost card
      if (i === 0) {
        bindDragEvents(card, item);
      }

      swipeCardDeck.appendChild(card);
    }
  }

  // Mouse drag coordinates calculator
  function bindDragEvents(cardEl, item) {
    let startX = 0;
    let startY = 0;
    let currentX = 0;
    let currentY = 0;
    let isDragging = false;
    
    const dragThreshold = 110;

    cardEl.addEventListener('mousedown', (e) => {
      if (e.target.closest('.swipe-action-btn')) return;
      isDragging = true;
      startX = e.clientX;
      startY = e.clientY;
      cardEl.style.transition = 'none';
    });

    document.addEventListener('mousemove', (e) => {
      if (!isDragging) return;

      currentX = e.clientX - startX;
      currentY = e.clientY - startY;
      const rotateDeg = currentX / 10;
      
      cardEl.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) rotate(${rotateDeg}deg)`;

      // Draw PASS/SAVE stamp opacities
      if (currentX > 30) {
        const opacity = Math.min(1, (currentX - 30) / 80);
        overlayKeep.style.opacity = opacity;
        overlaySkip.style.opacity = 0;
      } else if (currentX < -30) {
        const opacity = Math.min(1, (Math.abs(currentX) - 30) / 80);
        overlaySkip.style.opacity = opacity;
        overlayKeep.style.opacity = 0;
      } else {
        overlayKeep.style.opacity = 0;
        overlaySkip.style.opacity = 0;
      }
    });

    document.addEventListener('mouseup', () => {
      if (!isDragging) return;
      isDragging = false;

      overlayKeep.style.opacity = 0;
      overlaySkip.style.opacity = 0;
      
      cardEl.style.transition = 'transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.1)';

      if (currentX > dragThreshold) {
        cardEl.style.transform = `translate3d(500px, ${currentY}px, 0) rotate(45deg)`;
        cardEl.style.opacity = 0;
        setTimeout(() => swipeCardRight(item), 300);
      } else if (currentX < -dragThreshold) {
        cardEl.style.transform = `translate3d(-500px, ${currentY}px, 0) rotate(-45deg)`;
        cardEl.style.opacity = 0;
        setTimeout(() => swipeCardLeft(item), 300);
      } else {
        cardEl.style.transform = `translate3d(0, 0, 0) rotate(0deg)`;
      }

      currentX = 0;
      currentY = 0;
    });
  }

  // Keyboard controls key bindings
  document.addEventListener('keydown', (e) => {
    const swipeTabActive = panels.swipe.classList.contains('active');
    const modalActive = !listModal.classList.contains('hidden') || !detailModal.classList.contains('hidden');

    if (!swipeTabActive || modalActive) return;

    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      skipTopCard();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      likeTopCard();
    }
  });

  // Controls click triggers
  btnSwipeLeft.addEventListener('click', skipTopCard);
  btnSwipeRight.addEventListener('click', likeTopCard);

  function skipTopCard() {
    const topCard = swipeCardDeck.querySelector('.swipe-card-item:last-of-type');
    if (!topCard || swiperIndex >= swiperDeckItems.length) return;

    const item = swiperDeckItems[swiperIndex];
    topCard.style.transition = 'transform 0.4s ease, opacity 0.4s ease';
    topCard.style.transform = 'translate3d(-500px, 0, 0) rotate(-20deg)';
    topCard.style.opacity = 0;
    
    overlaySkip.style.opacity = 1;
    setTimeout(() => overlaySkip.style.opacity = 0, 300);

    setTimeout(() => swipeCardLeft(item), 300);
  }

  function likeTopCard() {
    const topCard = swipeCardDeck.querySelector('.swipe-card-item:last-of-type');
    if (!topCard || swiperIndex >= swiperDeckItems.length) return;

    const item = swiperDeckItems[swiperIndex];
    topCard.style.transition = 'transform 0.4s ease, opacity 0.4s ease';
    topCard.style.transform = 'translate3d(500px, 0, 0) rotate(20deg)';
    topCard.style.opacity = 0;

    overlayKeep.style.opacity = 1;
    setTimeout(() => overlayKeep.style.opacity = 0, 300);

    setTimeout(() => swipeCardRight(item), 300);
  }

  function swipeCardLeft(item) {
    showToast(`Passed on ${item.name}`, 'info');
    swiperIndex++;
    renderSwiperCards();
  }

  function swipeCardRight(item) {
    if (!wishlist.some(w => w.id === item.id)) {
      wishlist.push(item);
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    }
    
    // Automatically trigger detail viewing on swiped-right item
    openDetailModal(item);

    swiperIndex++;
    renderSwiperCards();
  }

  // Reset swiper pool
  btnResetSwiper.addEventListener('click', () => {
    initializeSwiperDeck();
  });

  // Stop Swiping Tab Minimizer Button
  btnStopSwiping.addEventListener('click', () => {
    switchTab('home');
    showToast('Minimizing Swiper view.', 'info');
  });


  /* ==========================================================================
     LISTINGS REGISTRATION & MODAL (FAB TRIGGERS)
     ========================================================================== */

  // Open listing modal
  fabCreateListing.addEventListener('click', () => {
    listModal.classList.remove('hidden');
  });

  // Close listing modal
  function closeListModal() {
    listModal.classList.add('hidden');
    createListingForm.reset();
  }

  btnCloseListModal.addEventListener('click', closeListModal);

  // Listing form submit handler
  createListingForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = createListingForm.elements['name'].value.trim();
    let price = createListingForm.elements['price'].value.trim();
    const condition = createListingForm.elements['condition'].value.trim();
    const category = createListingForm.elements['category'].value.trim();
    const desc = createListingForm.elements['desc'].value.trim();

    if (!name || !price || !condition || !category || !desc) {
      showToast('Please fill out all listing fields.', 'error');
      return;
    }

    if (!price.startsWith('$')) {
      price = '$' + price;
    }

    const randomIconIndex = Math.floor(Math.random() * listingIcons.length);
    const colorClass = Math.random() > 0.5 ? 'color-violet' : 'color-cyan';

    const listingData = {
      name,
      category,
      price,
      condition,
      desc,
      seller: user.username,
      colorClass,
      svg: listingIcons[randomIconIndex]
    };

    try {
      showToast('Publishing listing...', 'info');
      const result = await createListing(listingData);

      // Prepend to local listing stack
      listings.unshift(result.listing);
      
      closeListModal();
      showToast('Listing published successfully! 🚀', 'success');

      // Update grid tables
      renderFeedListings();
      renderMyListings();
      initializeSwiperDeck();
    } catch (err) {
      showToast(err.message || 'Failed to publish listing.', 'error');
    }
  });


  /* ==========================================================================
     PRODUCT DETAILED INFO POPUP MODAL
     ========================================================================== */

  function openDetailModal(item) {
    detailItemTitle.textContent = item.name;
    detailItemIconWrapper.innerHTML = item.svg;
    detailItemIconWrapper.className = `detail-icon-box ${item.colorClass}`;
    detailItemCategory.textContent = item.category;
    detailItemCondition.textContent = item.condition;
    detailItemPrice.textContent = item.price;
    detailItemSeller.textContent = `Listed by @${item.seller}`;
    detailItemDesc.textContent = item.desc;

    // Toggle button details if already in wishlist
    const isSaved = wishlist.some(w => w.id === item.id);
    if (isSaved) {
      btnDetailAddWishlist.textContent = "Saved to Wishlist ❤️";
      btnDetailAddWishlist.disabled = true;
      btnDetailAddWishlist.className = "modal-btn success-color disabled";
    } else {
      btnDetailAddWishlist.textContent = "Add to Wishlist ❤️";
      btnDetailAddWishlist.disabled = false;
      btnDetailAddWishlist.className = "modal-btn success-color";
    }

    // Bind modal action save
    btnDetailAddWishlist.onclick = () => {
      if (!wishlist.some(w => w.id === item.id)) {
        wishlist.push(item);
        localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
        showToast('Added to Wishlist!', 'success');
        
        btnDetailAddWishlist.textContent = "Saved to Wishlist ❤️";
        btnDetailAddWishlist.disabled = true;
        btnDetailAddWishlist.className = "modal-btn success-color disabled";

        // Refresh views
        renderWishlist();
        initializeSwiperDeck();
      }
    };

    detailModal.classList.remove('hidden');
  }

  function closeDetailModal() {
    detailModal.classList.add('hidden');
  }

  btnCloseDetailModal.addEventListener('click', closeDetailModal);
  
  detailModal.addEventListener('click', (e) => {
    if (e.target === detailModal) {
      closeDetailModal();
    }
  });


  /* ==========================================================================
     INITIAL PREPARATION INVOCATIONS
     ========================================================================== */
  
  // Load listings from Express Server on load
  await loadListingsFromServer();
});
