const express = require('express');
const router = express.Router();
const { readListings, writeListings } = require('../utils/db');

// Route: Get all listings
router.get('/', (req, res) => {
  const listings = readListings();
  return res.json({
    success: true,
    listings
  });
});

// Route: Create new listing
router.post('/', (req, res) => {
  const { name, category, price, condition, desc, seller, colorClass, svg } = req.body;

  if (!name || !category || !price || !condition || !desc || !seller) {
    return res.status(400).json({ success: false, message: 'Missing listing fields.' });
  }

  const listings = readListings();

  const newListing = {
    id: Date.now(),
    name,
    category,
    price,
    condition,
    desc,
    seller,
    colorClass: colorClass || (Math.random() > 0.5 ? 'color-violet' : 'color-cyan'),
    svg: svg || `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><path d="M9 9h6v6H9z"/></svg>`
  };

  listings.unshift(newListing);
  const writeSuccess = writeListings(listings);

  if (!writeSuccess) {
    return res.status(500).json({ success: false, message: 'Failed to write listing to database.' });
  }

  return res.json({
    success: true,
    listing: newListing
  });
});

module.exports = router;
