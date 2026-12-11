import { state } from './state.js';
import { showToast } from '../utils.js';
import { matchesCategory } from './search-filter.js';
import { openDetailModal, openStopSwipingModal } from './modals.js';
import { switchTab } from './tab-router.js';
import { renderWishlist } from './wishlist-manager.js';
import { saveWishlist, contactSeller } from '../api.js';

let swipeCardDeck = null;
let btnSwipeLeft = null;
let btnSwipeRight = null;
let overlaySkip = null;
let overlayKeep = null;
let swiperEmptyState = null;
let btnResetSwiper = null;
let btnStopSwiping = null;

/**
 * Initializes Swiper deck selectors and binds mouse/keyboard/button events
 */
export function initSwiperDeckControls() {
  swipeCardDeck = document.getElementById('swipe-card-deck');
  btnSwipeLeft = document.getElementById('btn-swipe-left');
  btnSwipeRight = document.getElementById('btn-swipe-right');
  overlaySkip = document.getElementById('swipe-overlay-skip');
  overlayKeep = document.getElementById('swipe-overlay-keep');
  swiperEmptyState = document.getElementById('swiper-empty-state');
  btnResetSwiper = document.getElementById('btn-reset-swiper');
  btnStopSwiping = document.getElementById('btn-stop-swiping');

  // Manual Swipe Controls click handlers
  if (btnSwipeLeft) btnSwipeLeft.addEventListener('click', skipTopCard);
  if (btnSwipeRight) btnSwipeRight.addEventListener('click', likeTopCard);

  // Reset swiper pool click handler
  if (btnResetSwiper) {
    btnResetSwiper.addEventListener('click', () => {
      initializeSwiperDeck();
    });
  }

  // Stop Swiping Tab Minimizer Button
  if (btnStopSwiping) {
    btnStopSwiping.addEventListener('click', () => {
      openStopSwipingModal();
    });
  }

  // Keyboard controls key bindings
  document.addEventListener('keydown', (e) => {
    // Only capture keypresses when swiper panel is active and no modals are open
    const swipePanel = document.getElementById('panel-swipe');
    const swipeTabActive = swipePanel && swipePanel.classList.contains('active');
    
    const listModal = document.getElementById('listing-modal');
    const detailModal = document.getElementById('detail-modal');
    const modalActive = (listModal && !listModal.classList.contains('hidden')) || 
                        (detailModal && !detailModal.classList.contains('hidden'));

    if (!swipeTabActive || modalActive) return;

    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      skipTopCard();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      likeTopCard();
    }
  });
}

/**
 * Filter listings to prepare the active swiping deck stack
 */
export function initializeSwiperDeck() {
  const wishlistIds = state.wishlist.map(w => w.id);
  
  // Filter listings by swipe category selections (excl. owned products & wishlisted items)
  state.swiperDeckItems = state.listings.filter(item => {
    const categoryMatch = matchesCategory(item.category, state.swipeCategoryFilter);
    const notInWishlist = !wishlistIds.includes(item.id);
    const notOwnItem = item.seller !== state.user.username;
    return categoryMatch && notInWishlist && notOwnItem;
  });

  state.swiperIndex = 0;
  renderSwiperCards();
}

export function renderSwiperCards() {
  if (!swipeCardDeck) return;
  const oldCards = swipeCardDeck.querySelectorAll('.swipe-card-item');
  oldCards.forEach(c => c.remove());

  if (state.swiperIndex >= state.swiperDeckItems.length) {
    if (swiperEmptyState) swiperEmptyState.classList.remove('hidden');
    return;
  }

  if (swiperEmptyState) swiperEmptyState.classList.add('hidden');

  // Layer up to 3 cards for tinder-like visual stack depth
  const maxCards = Math.min(3, state.swiperDeckItems.length - state.swiperIndex);
  
  for (let i = maxCards - 1; i >= 0; i--) {
    const itemIndex = state.swiperIndex + i;
    const item = state.swiperDeckItems[itemIndex];
    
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
      <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 8px;">
        <span class="listing-tag condition-tag" style="width: fit-content">${item.condition}</span>
        <span class="listing-tag location-tag" style="width: fit-content; background: var(--bg-tertiary);">📍 ${item.location || 'Location Unknown'}</span>
      </div>
      <p class="swipe-card-desc">${item.desc}</p>
      <div class="swipe-card-actions">
        <button class="swipe-action-btn details-btn" style="width: 100%; text-align: center;">View Details</button>
      </div>
    `;

    // Card details trigger
    card.querySelector('.details-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      openDetailModal(item);
    });

    // Drag event binding on the frontmost card
    if (i === 0) {
      bindDragEvents(card, item);
    }

    swipeCardDeck.appendChild(card);
  }
}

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

    // Draw stamp indicators
    if (currentX > 30) {
      const opacity = Math.min(1, (currentX - 30) / 80);
      if (overlayKeep) overlayKeep.style.opacity = opacity;
      if (overlaySkip) overlaySkip.style.opacity = 0;
    } else if (currentX < -30) {
      const opacity = Math.min(1, (Math.abs(currentX) - 30) / 80);
      if (overlaySkip) overlaySkip.style.opacity = opacity;
      if (overlayKeep) overlayKeep.style.opacity = 0;
    } else {
      if (overlayKeep) overlayKeep.style.opacity = 0;
      if (overlaySkip) overlaySkip.style.opacity = 0;
    }
  });

  document.addEventListener('mouseup', () => {
    if (!isDragging) return;
    isDragging = false;

    if (overlayKeep) overlayKeep.style.opacity = 0;
    if (overlaySkip) overlaySkip.style.opacity = 0;
    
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

function skipTopCard() {
  if (!swipeCardDeck) return;
  const topCard = swipeCardDeck.querySelector('.swipe-card-item:last-of-type');
  if (!topCard || state.swiperIndex >= state.swiperDeckItems.length) return;

  const item = state.swiperDeckItems[state.swiperIndex];
  topCard.style.transition = 'transform 0.4s ease, opacity 0.4s ease';
  topCard.style.transform = 'translate3d(-500px, 0, 0) rotate(-20deg)';
  topCard.style.opacity = 0;
  
  if (overlaySkip) overlaySkip.style.opacity = 1;
  setTimeout(() => { if (overlaySkip) overlaySkip.style.opacity = 0; }, 300);

  setTimeout(() => swipeCardLeft(item), 300);
}

function likeTopCard() {
  if (!swipeCardDeck) return;
  const topCard = swipeCardDeck.querySelector('.swipe-card-item:last-of-type');
  if (!topCard || state.swiperIndex >= state.swiperDeckItems.length) return;

  const item = state.swiperDeckItems[state.swiperIndex];
  topCard.style.transition = 'transform 0.4s ease, opacity 0.4s ease';
  topCard.style.transform = 'translate3d(500px, 0, 0) rotate(20deg)';
  topCard.style.opacity = 0;

  if (overlayKeep) overlayKeep.style.opacity = 1;
  setTimeout(() => { if (overlayKeep) overlayKeep.style.opacity = 0; }, 300);

  setTimeout(() => swipeCardRight(item), 300);
}

function swipeCardLeft(item) {
  showToast(`Passed on ${item.name}`, 'info');
  state.swiperIndex++;
  renderSwiperCards();
}

function swipeCardRight(item) {
  if (!state.wishlist.some(w => w.id === item.id)) {
    state.wishlist.push(item);
    void saveWishlist(state.wishlist.map(w => w.id)).catch(() => {});
  }
  
  // Refresh wishlist grid content
  renderWishlist();

  state.swiperIndex++;
  renderSwiperCards();
  
  // Prompt contact by opening detail modal
  openDetailModal(item);
}
