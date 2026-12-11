import { initThemeToggle } from './theme.js';
import { showToast } from './utils.js';
import { getCurrentUser } from './api.js';

// Pre-loved Item Deck Seed Data
const showcaseDeck = [
  {
    name: "Retro Polaroid SX-70",
    category: "Cameras & Electronics",
    desc: "Captures instant physical memories with a satisfying whir. Slightly dusty but fully operational! Lens is crystal clear.",
    condition: "Good",
    price: "Rs 65",
    colorClass: "color-violet",
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
            <circle cx="12" cy="13" r="4"></circle>
            <path d="M12 9a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z"></path>
          </svg>`
  },
  {
    name: "1978 Vintage Skateboard",
    category: "Sporting Goods",
    desc: "Classic maple wood board with retro polyurethane wheels. Heavy scratches from rad grinds, but ready to cruise.",
    condition: "Fair / Used",
    price: "Rs 45",
    colorClass: "color-cyan",
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="2" y="9" width="20" height="6" rx="3"></rect>
            <circle cx="6" cy="18" r="2"></circle>
            <circle cx="18" cy="18" r="2"></circle>
            <circle cx="6" cy="6" r="2"></circle>
            <circle cx="18" cy="6" r="2"></circle>
          </svg>`
  },
  {
    name: "Classic Vinyl Turntable",
    category: "Audio Equipment",
    desc: "Belt-driven record player. Sound is crisp, wood cabinet finish has minimal scratches. A perfect home for your vinyl collection.",
    condition: "Excellent",
    price: "Rs 110",
    colorClass: "color-violet",
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
            <circle cx="12" cy="12" r="6"></circle>
            <circle cx="12" cy="12" r="1"></circle>
            <path d="M19 12h-3"></path>
            <path d="M12 5v3"></path>
            <path d="M17 7l-3.5 6.5"></path>
          </svg>`
  },
  {
    name: "Original Green Gameboy",
    category: "Collectibles & Games",
    desc: "8-bit handheld masterpiece from 1989. Still plays Tetris like a dream. Sound volume slider is missing, but screen is clean.",
    condition: "Vintage Good",
    price: "Rs 85",
    colorClass: "color-cyan",
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="4" y="2" width="16" height="20" rx="2"></rect>
            <rect x="6" y="4" width="12" height="7" rx="1"></rect>
            <circle cx="12" cy="18" r="1.5"></circle>
            <circle cx="16" cy="18" r="1.5"></circle>
            <line x1="8" y1="14" x2="8" y2="16"></line>
            <line x1="7" y1="15" x2="9" y2="15"></line>
          </svg>`
  },
  {
    name: "Mid-Century Modern Desk Lamp",
    category: "Home & Furniture",
    desc: "Gooseneck articulating brass study lamp. Warm orange glow. Plug has been re-wired to modern standards for safety.",
    condition: "Refurbished",
    price: "Rs 35",
    colorClass: "color-violet",
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 2v6"></path>
            <path d="M6 8h12l-2 10H8L6 8Z"></path>
            <path d="M12 18v3"></path>
            <path d="M8 21h8"></path>
          </svg>`
  }
];

document.addEventListener('DOMContentLoaded', async () => {
  // Initialize light/dark mode buttons
  initThemeToggle('theme-toggle', (newTheme) => {
    showToast(`Theme changed to ${newTheme}!`, 'success');
  });

  try {
    const session = await getCurrentUser();
    if (session.user) {
      window.location.href = 'home.html';
      return;
    }
  } catch {
    // Not logged in.
  }

  // DOM elements
  const cardLinkLogin = document.getElementById('card-goto-login');
  const cardLinkSignup = document.getElementById('card-goto-signup');
  const shuffleBtn = document.getElementById('btn-shuffle-deck');
  const itemIconWrapper = document.getElementById('deck-item-icon-wrapper');
  const itemName = document.getElementById('deck-item-name');
  const itemCategory = document.getElementById('deck-item-category');
  const itemDesc = document.getElementById('deck-item-desc');
  const itemPrice = document.getElementById('deck-item-price');
  const itemCondition = document.getElementById('deck-item-condition');
  const deckCardEl = document.getElementById('deck-showcase-card');

  // Set card clicks
  if (cardLinkLogin) cardLinkLogin.addEventListener('click', () => window.location.href = 'login.html');
  if (cardLinkSignup) cardLinkSignup.addEventListener('click', () => window.location.href = 'signup.html');

  // Current deck item state index
  let currentIndex = 0;

  // Function to show deck item
  function renderDeckItem(index) {
    const item = showcaseDeck[index];
    if (!item) return;

    // Apply fading animation classes
    deckCardEl.style.opacity = '0';
    deckCardEl.style.transform = 'translateY(10px) scale(0.98)';
    
    setTimeout(() => {
      // Clear old color classes from icon wrapper
      itemIconWrapper.className = 'deck-icon-container';
      itemIconWrapper.classList.add(item.colorClass);
      
      // Update HTML content
      itemIconWrapper.innerHTML = item.svg;
      itemName.textContent = item.name;
      itemCategory.textContent = item.category;
      itemDesc.textContent = item.desc;
      itemPrice.textContent = item.price;
      itemCondition.textContent = item.condition;

      // Fade back in
      deckCardEl.style.opacity = '1';
      deckCardEl.style.transform = 'translateY(0) scale(1)';
    }, 250);
  }

  // Bind shuffle button click
  if (shuffleBtn) {
    shuffleBtn.addEventListener('click', () => {
      // Get new random index (different from current if possible)
      let nextIndex;
      do {
        nextIndex = Math.floor(Math.random() * showcaseDeck.length);
      } while (nextIndex === currentIndex && showcaseDeck.length > 1);

      currentIndex = nextIndex;
      renderDeckItem(currentIndex);
      
      // Play brief scale transition on button
      shuffleBtn.style.transform = 'scale(0.95)';
      setTimeout(() => shuffleBtn.style.transform = 'scale(1)', 150);
    });
  }

  // Render initial item
  renderDeckItem(0);
});
