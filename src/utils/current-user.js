const User = require('../models/User');
const { getCookieValue } = require('./session');

async function getCurrentUserFromRequest(req) {
  const sessionToken = getCookieValue(req, 'rummage_session');
  if (!sessionToken) {
    return null;
  }

  return User.findOne({ sessionToken });
}

function buildUserPayload(user, wishlist = []) {
  return {
    name: user.name,
    username: user.username,
    email: user.email,
    phone: user.phone,
    address: user.address || '',
    bio: user.bio || '',
    theme: user.theme || 'light',
    wishlist
  };
}

module.exports = {
  getCurrentUserFromRequest,
  buildUserPayload
};