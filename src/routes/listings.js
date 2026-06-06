const express = require('express');
const router = express.Router();
const Listing = require('../models/Listing');

// Route: Get all listings
router.get('/', async (req, res) => {
  try {
    const listings = await Listing.find({}).sort({ id: -1 });
    return res.json({
      success: true,
      listings
    });
  } catch (err) {
    console.error('Error fetching listings:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch listings from database.' });
  }
});

// Route: Create new listing
router.post('/', async (req, res) => {
  const { name, category, price, condition, desc, seller, colorClass, svg } = req.body;

  if (!name || !category || !price || !condition || !desc || !seller) {
    return res.status(400).json({ success: false, message: 'Missing listing fields.' });
  }

  try {
    const newListing = new Listing({
      id: Date.now(),
      name,
      category,
      price,
      condition,
      desc,
      seller,
      colorClass: colorClass || (Math.random() > 0.5 ? 'color-violet' : 'color-cyan'),
      svg: svg || `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><path d="M9 9h6v6H9z"/></svg>`
    });

    await newListing.save();

    return res.json({
      success: true,
      listing: newListing
    });
  } catch (err) {
    console.error('Error creating listing:', err);
    return res.status(500).json({ success: false, message: 'Failed to write listing to database.' });
  }
});

module.exports = router;
