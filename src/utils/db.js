const fs = require('fs');
const path = require('path');

const USERS_FILE = path.join(__dirname, '..', '..', 'users.json');
const LISTINGS_FILE = path.join(__dirname, '..', '..', 'listings.json');

/**
 * Reads users list from JSON database file
 * @returns {Array} List of users
 */
function readUsers() {
  try {
    if (!fs.existsSync(USERS_FILE)) {
      fs.writeFileSync(USERS_FILE, JSON.stringify([], null, 2));
      return [];
    }
    const data = fs.readFileSync(USERS_FILE, 'utf8');
    return JSON.parse(data || '[]');
  } catch (error) {
    console.error('Error reading users file:', error);
    return [];
  }
}

/**
 * Writes users list back to JSON database file
 * @param {Array} users 
 * @returns {Boolean} success indicator
 */
function writeUsers(users) {
  try {
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
    return true;
  } catch (error) {
    console.error('Error writing to users file:', error);
    return false;
  }
}

/**
 * Reads listings list from JSON database file
 * @returns {Array} List of listings
 */
function readListings() {
  try {
    if (!fs.existsSync(LISTINGS_FILE)) {
      fs.writeFileSync(LISTINGS_FILE, JSON.stringify([], null, 2));
      return [];
    }
    const data = fs.readFileSync(LISTINGS_FILE, 'utf8');
    return JSON.parse(data || '[]');
  } catch (error) {
    console.error('Error reading listings file:', error);
    return [];
  }
}

/**
 * Writes listings list back to JSON database file
 * @param {Array} listings 
 * @returns {Boolean} success indicator
 */
function writeListings(listings) {
  try {
    fs.writeFileSync(LISTINGS_FILE, JSON.stringify(listings, null, 2));
    return true;
  } catch (error) {
    console.error('Error writing to listings file:', error);
    return false;
  }
}

module.exports = {
  readUsers,
  writeUsers,
  readListings,
  writeListings
};
