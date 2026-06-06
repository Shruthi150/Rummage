import { state, listingIcons } from './state.js';
import { createListing } from '../api.js';
import { showToast } from '../utils.js';
import { renderFeedListings, renderMyListings } from './search-filter.js';
import { initializeSwiperDeck } from './swiper-deck.js';
import { removeFromWishlist, renderWishlist } from './wishlist-manager.js';
import { switchTab } from './tab-router.js';
import { saveWishlist } from '../api.js';

let listModal = null;
let btnCloseListModal = null;
let createListingForm = null;

let detailModal = null;
let btnCloseDetailModal = null;
let detailItemTitle = null;
let detailItemIconWrapper = null;
let detailItemCategory = null;
let detailItemCondition = null;
let detailItemPrice = null;
let detailItemSeller = null;
let detailItemDesc = null;
let btnDetailAddWishlist = null;

let stopSwipingModal = null;
let btnCloseStopModal = null;
let btnStopReviewWishlist = null;
let btnStopGoHome = null;

/**
 * Initializes listing creation modals and detailed info popups DOM elements & events
 */
export function initModals() {
  const fabCreateListing = document.getElementById('fab-create-listing');
  listModal = document.getElementById('listing-modal');
  btnCloseListModal = document.getElementById('btn-close-list-modal');
  createListingForm = document.getElementById('form-create-listing');

  detailModal = document.getElementById('detail-modal');
  btnCloseDetailModal = document.getElementById('btn-close-detail-modal');
  detailItemTitle = document.getElementById('detail-item-title');
  detailItemIconWrapper = document.getElementById('detail-item-icon-wrapper');
  detailItemCategory = document.getElementById('detail-item-category');
  detailItemCondition = document.getElementById('detail-item-condition');
  detailItemPrice = document.getElementById('detail-item-price');
  detailItemSeller = document.getElementById('detail-item-seller');
  detailItemDesc = document.getElementById('detail-item-desc');
  btnDetailAddWishlist = document.getElementById('btn-detail-add-wishlist');

  // Open listing creation form modal
  if (fabCreateListing) {
    fabCreateListing.addEventListener('click', () => {
      if (listModal) listModal.classList.remove('hidden');
    });
  }

  // Initialize Stop Swiping Exit Choices Modal
  stopSwipingModal = document.getElementById('stop-swiping-modal');
  btnCloseStopModal = document.getElementById('btn-close-stop-modal');
  btnStopReviewWishlist = document.getElementById('btn-stop-review-wishlist');
  btnStopGoHome = document.getElementById('btn-stop-go-home');

  if (btnCloseStopModal) {
    btnCloseStopModal.addEventListener('click', () => {
      if (stopSwipingModal) stopSwipingModal.classList.add('hidden');
    });
  }

  if (stopSwipingModal) {
    stopSwipingModal.addEventListener('click', (e) => {
      if (e.target === stopSwipingModal) {
        stopSwipingModal.classList.add('hidden');
      }
    });
  }

  if (btnStopReviewWishlist) {
    btnStopReviewWishlist.addEventListener('click', () => {
      if (stopSwipingModal) stopSwipingModal.classList.add('hidden');
      switchTab('wishlist');
    });
  }

  if (btnStopGoHome) {
    btnStopGoHome.addEventListener('click', () => {
      if (stopSwipingModal) stopSwipingModal.classList.add('hidden');
      switchTab('home');
    });
  }

  // Close listing creation modal
  if (btnCloseListModal) {
    btnCloseListModal.addEventListener('click', closeListModal);
  }

  // Close detail view modal
  if (btnCloseDetailModal) {
    btnCloseDetailModal.addEventListener('click', closeDetailModal);
  }

  // Background overlay click modal closer
  if (detailModal) {
    detailModal.addEventListener('click', (e) => {
      if (e.target === detailModal) {
        closeDetailModal();
      }
    });
  }

  // Listing creation form submit handler
  if (createListingForm) {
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
        seller: state.user.username,
        colorClass,
        svg: listingIcons[randomIconIndex]
      };

      try {
        showToast('Publishing listing...', 'info');
        const result = await createListing(listingData);

        // Prepend to local listing stack
        state.listings.unshift(result.listing);
        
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
  }
}

export function closeListModal() {
  if (listModal) listModal.classList.add('hidden');
  if (createListingForm) createListingForm.reset();
}

export function closeDetailModal() {
  if (detailModal) detailModal.classList.add('hidden');
}

/**
 * Opens detailed view modal for a specific marketplace listing
 * @param {object} item 
 */
export function openDetailModal(item) {
  if (!detailModal) return;
  detailItemTitle.textContent = item.name;
  detailItemIconWrapper.innerHTML = item.svg;
  detailItemIconWrapper.className = `detail-icon-box ${item.colorClass}`;
  detailItemCategory.textContent = item.category;
  detailItemCondition.textContent = item.condition;
  detailItemPrice.textContent = item.price;
  detailItemSeller.textContent = `Listed by @${item.seller}`;
  detailItemDesc.textContent = item.desc;

  // Toggle button details based on owner and wishlist status
  if (item.seller === state.user.username) {
    // Self-listing block
    btnDetailAddWishlist.textContent = "Your Listing 📦";
    btnDetailAddWishlist.disabled = true;
    btnDetailAddWishlist.className = "modal-btn disabled";
    btnDetailAddWishlist.onclick = null;
  } else {
    const isSaved = state.wishlist.some(w => w.id === item.id);
    if (isSaved) {
      btnDetailAddWishlist.textContent = "Remove from Wishlist 💔";
      btnDetailAddWishlist.disabled = false;
      btnDetailAddWishlist.className = "modal-btn danger-color";
      
      btnDetailAddWishlist.onclick = () => {
        removeFromWishlist(item.id);
        btnDetailAddWishlist.textContent = "Add to Wishlist ❤️";
        btnDetailAddWishlist.className = "modal-btn success-color";
        bindDetailAddWishlistAction(item);
      };
    } else {
      btnDetailAddWishlist.textContent = "Add to Wishlist ❤️";
      btnDetailAddWishlist.disabled = false;
      btnDetailAddWishlist.className = "modal-btn success-color";
      
      bindDetailAddWishlistAction(item);
    }
  }

  detailModal.classList.remove('hidden');
}

function bindDetailAddWishlistAction(item) {
  btnDetailAddWishlist.onclick = () => {
    if (!state.wishlist.some(w => w.id === item.id)) {
      state.wishlist.push(item);
      void saveWishlist(state.wishlist.map(w => w.id)).catch(() => {});
      showToast('Added to Wishlist!', 'success');
      
      btnDetailAddWishlist.textContent = "Remove from Wishlist 💔";
      btnDetailAddWishlist.className = "modal-btn danger-color";
      
      btnDetailAddWishlist.onclick = () => {
        removeFromWishlist(item.id);
        btnDetailAddWishlist.textContent = "Add to Wishlist ❤️";
        btnDetailAddWishlist.className = "modal-btn success-color";
        bindDetailAddWishlistAction(item);
      };

      renderWishlist();
      initializeSwiperDeck();
    }
  };
}

export function openStopSwipingModal() {
  if (stopSwipingModal) stopSwipingModal.classList.remove('hidden');
}
