const API_BASE = '';

async function request(url, options = {}) {
  return fetch(url, {
    credentials: 'same-origin',
    ...options,
    headers: {
      ...(options.headers || {})
    }
  });
}

/**
 * Handles error checking for responses
 * @param {Response} response 
 * @returns {Promise<object>} JSON parsed object
 */
async function handleResponse(response) {
  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error('Server returned an invalid response. Make sure the Rummage server is running.');
  }
  if (!response.ok || !result.success) {
    throw new Error(result.message || 'API request failed');
  }
  return result;
}

async function safeFetch(url, options) {
  try {
    return await fetch(url, options);
  } catch {
    throw new Error('Cannot reach the server. Run npm start and open http://localhost:3000');
  }
}

/**
 * Call the Login endpoint
 * @param {string} username 
 * @param {string} password 
 */
export async function login(username, password) {
  const response = await request(`${API_BASE}/api/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  return handleResponse(response);
}

/**
 * Call the Signup Init endpoint
 * @param {object} userData - { name, username, phone, email, password }
 */
export async function signupInit(userData) {
  const response = await request(`${API_BASE}/api/signup-init`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData)
  });
  return handleResponse(response);
}

/**
 * Call the Signup Verify endpoint
 * @param {string} signupToken 
 * @param {string} emailOtp 
 */
export async function signupVerify(signupToken, emailOtp) {
  const response = await request(`${API_BASE}/api/signup-verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ signupToken, emailOtp })
  });
  return handleResponse(response);
}

/**
 * Resend the signup verification code
 * @param {string} signupToken
 */
export async function resendSignupOtp(signupToken) {
  const response = await request(`${API_BASE}/api/signup-resend`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ signupToken })
  });
  return handleResponse(response);
}

/**
 * Fetch all listings from server
 */
export async function getListings() {
  const response = await request(`${API_BASE}/api/listings`, {
    method: 'GET'
  });
  return handleResponse(response);
}

/**
 * Send new listing to server
 * @param {object} listingData 
 */
export async function createListing(listingData) {
  const response = await request(`${API_BASE}/api/listings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(listingData)
  });
  return handleResponse(response);
}

/**
 * Update user profile details
 * @param {object} profileData - { username, name, email, phone, address, bio }
 */
export async function updateProfile(profileData) {
  const response = await request(`${API_BASE}/api/update-profile`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(profileData)
  });
  return handleResponse(response);
}

export async function getCurrentUser() {
  const response = await request(`${API_BASE}/api/me`, { method: 'GET' });
  return handleResponse(response);
}

export async function logout() {
  const response = await request(`${API_BASE}/api/logout`, { method: 'POST' });
  return handleResponse(response);
}

export async function getThemePreference() {
  const response = await request(`${API_BASE}/api/theme`, { method: 'GET' });
  return handleResponse(response);
}

export async function saveThemePreference(theme) {
  const response = await request(`${API_BASE}/api/theme`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ theme })
  });
  return handleResponse(response);
}

export async function getWishlist() {
  const response = await request(`${API_BASE}/api/wishlist`, { method: 'GET' });
  return handleResponse(response);
}

export async function saveWishlist(wishlistIds) {
  const response = await request(`${API_BASE}/api/wishlist`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ wishlistIds })
  });
  return handleResponse(response);
}
