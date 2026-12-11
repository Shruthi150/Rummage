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
 * @param {string} [pincode] Optional pincode to filter by
 * @param {string} [state] Optional state to filter by
 */
export async function getListings(pincode, state) {
  let url = `${API_BASE}/api/listings`;
  const params = new URLSearchParams();
  if (pincode) params.append('pincode', pincode);
  if (state) params.append('state', state);
  
  const queryString = params.toString();
  if (queryString) {
    url += `?${queryString}`;
  }

  const response = await request(url, {
    method: 'GET'
  });
  return handleResponse(response);
}

/**
 * Send new listing to server
 * @param {object} listingData 
 */
export async function createListing(listingData) {
  let options = {
    method: 'POST',
    body: null,
    headers: {}
  };
  if (listingData instanceof FormData) {
    // Let browser set the correct multipart/form-data headers
    options.body = listingData;
  } else {
    options.headers = { 'Content-Type': 'application/json' };
    options.body = JSON.stringify(listingData);
  }
  const response = await request(`${API_BASE}/api/listings`, options);
  return handleResponse(response);
}

/**
 * Update an existing listing's text details
 * @param {number} id - Listing ID
 * @param {object} listingData - Fields to update
 */
export async function updateListing(id, payload) {
  let options = {
    method: 'PUT'
  };
  
  if (payload instanceof FormData) {
    options.body = payload;
    // Do NOT set Content-Type header when using FormData; the browser sets it with the boundary automatically.
  } else {
    options.headers = { 'Content-Type': 'application/json' };
    options.body = JSON.stringify(payload);
  }

  const response = await request(`${API_BASE}/api/listings/${id}`, options);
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

export async function initEmailUpdate(newEmail) {
  const response = await request(`${API_BASE}/api/init-email-update`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ newEmail })
  });
  return handleResponse(response);
}

export async function verifyEmailUpdate(emailOtp) {
  const response = await request(`${API_BASE}/api/verify-email-update`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ emailOtp })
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

export async function contactSeller(listingId, sharePhone = false) {
  const response = await request(`${API_BASE}/api/listings/${listingId}/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sharePhone })
  });
  return handleResponse(response);
}

// Chat Endpoints
export async function getInbox() {
  const response = await request(`${API_BASE}/api/chat/inbox`, { method: 'GET' });
  return handleResponse(response);
}

export async function markAsRead(username) {
  const response = await request(`${API_BASE}/api/chat/${encodeURIComponent(username)}/read`, { method: 'POST' });
  return handleResponse(response);
}

export async function markListingSold(listingId, soldTo) {
  const response = await request(`${API_BASE}/api/listings/${listingId}/sold`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ soldTo })
  });
  return handleResponse(response);
}

// Upload additional images to an existing listing
export async function uploadListingImages(listingId, formData) {
  const response = await request(`${API_BASE}/api/listings/upload/${listingId}`, {
    method: 'POST',
    body: formData
  });
  return handleResponse(response);
}

export async function deleteListing(listingId) {
  const response = await request(`${API_BASE}/api/listings/${listingId}`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' }
  });
  return handleResponse(response);
}

export async function reportListing(listingId, reason) {
  const response = await request(`${API_BASE}/api/listings/${listingId}/report`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ reason })
  });
  return handleResponse(response);
}

export async function getChatHistory(username) {
  const response = await request(`${API_BASE}/api/chat/${encodeURIComponent(username)}`, { method: 'GET' });
  return handleResponse(response);
}

export async function sendMessage(username, content) {
  const response = await request(`${API_BASE}/api/chat/${encodeURIComponent(username)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content })
  });
  return handleResponse(response);
}
