import { state } from './state.js';
import { showToast } from '../utils.js';
import { renderListingsGrid } from './search-filter.js';
import { initializeSwiperDeck } from './swiper-deck.js';
import { saveWishlist } from '../api.js';

let wishlistGrid = null;
let wishlistCategoryFilter = null;

/**
 * Initializes wishlist DOM selectors
 */
export function initWishlistManager() {
  wishlistGrid = document.getElementById('wishlist-grid');
  wishlistCategoryFilter = document.getElementById('wishlist-category-filter');
  
  if (wishlistCategoryFilter) {
    wishlistCategoryFilter.addEventListener('change', () => {
      renderWishlist();
    });
  }
}

/**
 * Removes an item from the user's wishlist and syncs back to MongoDB
 * @param {number} itemId 
 */
export function removeFromWishlist(itemId) {
  const originalLength = state.wishlist.length;
  state.wishlist = state.wishlist.filter(w => w.id !== itemId);
  
  if (state.wishlist.length !== originalLength) {
    void saveWishlist(state.wishlist.map(item => item.id)).catch(() => {});
    showToast('Removed from Wishlist!', 'info');
    
    // Refresh Wish List panel grid
    renderWishlist();
    
    // Refresh Swiper stack deck
    initializeSwiperDeck();
    
    // Update detail modal state if currently visible for this item
    const detailModal = document.getElementById('detail-modal');
    const detailItemTitle = document.getElementById('detail-item-title');
    const btnDetailAddWishlist = document.getElementById('btn-detail-add-wishlist');
    
    if (detailModal && !detailModal.classList.contains('hidden') && detailItemTitle) {
      const match = state.listings.find(l => l.id === itemId);
      if (match && detailItemTitle.textContent === match.name && btnDetailAddWishlist) {
        btnDetailAddWishlist.textContent = "Add to Wishlist ❤️";
        btnDetailAddWishlist.className = "modal-btn success-color";
        
        // Re-bind to add action
        btnDetailAddWishlist.onclick = () => {
          if (!state.wishlist.some(w => w.id === match.id)) {
            state.wishlist.push(match);
            void saveWishlist(state.wishlist.map(item => item.id)).catch(() => {});
            showToast('Added to Wishlist!', 'success');
            
            btnDetailAddWishlist.textContent = "Remove from Wishlist 💔";
            btnDetailAddWishlist.className = "modal-btn danger-color";
            
            // Bind remove back
            btnDetailAddWishlist.onclick = () => {
              removeFromWishlist(match.id);
            };

            renderWishlist();
            initializeSwiperDeck();
          }
        };
      }
    }
  }
}

/**
 * Renders listings grid inside the Wish List tab panel
 */
export function renderWishlist() {
  const selectedCategory = wishlistCategoryFilter ? wishlistCategoryFilter.value : 'All';
  const filteredWishlist = selectedCategory === 'All'
    ? state.wishlist
    : state.wishlist.filter(item => item.category === selectedCategory);

  renderListingsGrid(
    wishlistGrid,
    filteredWishlist,
    selectedCategory === 'All'
      ? 'Your wish list is empty! Go to Rummage Swipe or click items to save them here.'
      : `No saved items in category "${selectedCategory}" match your wishlist.`,
    true
  );
}
