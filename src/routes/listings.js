const express = require('express');

const router = express.Router();
const Listing = require('../models/Listing');
const { getCurrentUserFromRequest } = require('../utils/current-user');

router.get('/', async (req, res) => {
  try {
    const listings = await Listing.find({}).sort({ id: -1 });
    return res.json({
      success: true,
      listings
    });
  } catch (error) {
    console.error('Error fetching listings:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch listings from database.' });
  }
});

router.post('/', async (req, res) => {
  const { name, category, price, condition, desc, colorClass, svg } = req.body;

  if (!name || !category || !price || !condition || !desc) {
    return res.status(400).json({ success: false, message: 'Missing listing fields.' });
  }

  try {
    const user = await getCurrentUserFromRequest(req);
    if (!user) {
      return res.status(401).json({ success: false, message: 'Not authenticated.' });
    }

    const newListing = new Listing({
      id: Date.now(),
      name,
      category,
      price,
      condition,
      desc,
      seller: user.username,
      colorClass: colorClass || (Math.random() > 0.5 ? 'color-violet' : 'color-cyan'),
      svg: svg || `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><path d="M9 9h6v6H9z"/></svg>`
    });

    await newListing.save();

    return res.json({
      success: true,
      listing: newListing
    });
  } catch (error) {
    console.error('Error creating listing:', error);
    return res.status(500).json({ success: false, message: 'Failed to write listing to database.' });
  }
});

module.exports = router;