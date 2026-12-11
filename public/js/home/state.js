import { getCurrentUser } from '../api.js';

export const listingIcons = [
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="1"/><path d="M17 7l-3.5 6.5"/></svg>`,
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="12" cy="12" r="4"/></svg>`,
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`,
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><rect x="6" y="4" width="12" height="7" rx="1"/><circle cx="12" cy="18" r="1.5"/></svg>`,
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v6"/><path d="M6 8h12l-2 10H8L6 8Z"/><path d="M12 18v3"/><path d="M8 21h8"/></svg>`,
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="9" width="20" height="6" rx="3"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/></svg>`
];

export const state = {
  listings: [],
  listingsLoading: false,
  listingsLoadError: '',
  wishlist: [],
  searchFilter: '',
  categoryFilter: null,
  sortFilter: 'date-desc',
  swipeCategoryFilter: 'All',
  swiperDeckItems: [],
  swiperIndex: 0,
  user: null
};

/**
 * Initializes the user profile and pulls the correct wishlist from MongoDB
 */
export async function initState() {
  try {
    const sessionResult = await getCurrentUser();
    state.user = sessionResult.user;
    state.wishlist = sessionResult.user.wishlist || [];
  } catch {
    state.user = null;
    state.wishlist = [];
  }
}
