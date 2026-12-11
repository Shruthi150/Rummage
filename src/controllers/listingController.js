/**
 * @file listingController.js
 * @description Controller for fetching, creating, updating, and interacting with listings.
 */

const Listing = require('../models/Listing');
const { getCurrentUserFromRequest } = require('../utils/current-user');
const User = require('../models/User');

/**
 * Fetches all listings and enriches them with seller data.
 */
exports.getListings = async (req, res) => {
  try {
    const listings = await Listing.find({ status: { $ne: 'deleted' } }).select('-images.data').lean().sort({ id: -1 });
    const sellerUsernames = [...new Set(listings.map(l => l.seller))];
    const sellers = await User.find({ username: { $in: sellerUsernames } }).lean();

    const sellerMap = {};
    sellers.forEach(s => { sellerMap[s.username] = s; });

    const users = await User.find({}, 'wishlist').lean();
    const wishlistCounts = {};
    users.forEach(u => {
      if (u.wishlist && Array.isArray(u.wishlist)) {
        u.wishlist.forEach(id => {
          wishlistCounts[id] = (wishlistCounts[id] || 0) + 1;
        });
      }
    });

    let enrichedListings = listings.map(l => {
      const sellerInfo = sellerMap[l.seller];
      let location = 'Location Unknown';
      let contactUrl = '#';
      let sellerPincode = null;
      if (sellerInfo && sellerInfo.address && typeof sellerInfo.address === 'object' && sellerInfo.address.city) {
        location = `${sellerInfo.address.city}, ${sellerInfo.address.state}`;
        sellerPincode = sellerInfo.address.pincode;
      }
      if (sellerInfo && sellerInfo.phone) {
        contactUrl = `tel:${sellerInfo.phone}`;
      }
      return { ...l, location, contactUrl, sellerPincode, wishlistCount: wishlistCounts[l.id] || 0 };
    });

    if (req.query.pincode) enrichedListings = enrichedListings.filter(l => l.sellerPincode === req.query.pincode);
    if (req.query.state) enrichedListings = enrichedListings.filter(l => l.location && l.location.includes(req.query.state));

    return res.json({ success: true, listings: enrichedListings });
  } catch (error) {
    console.error('Error fetching listings:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch listings from database.' });
  }
};

/**
 * Creates a new listing.
 */
exports.createListing = async (req, res) => {
  const { name, category, price, condition, desc, colorClass, svg } = req.body;

  if (!name || !category || !price || !condition || !desc) {
    return res.status(400).json({ success: false, message: 'Missing listing fields.' });
  }

  try {
    const user = await getCurrentUserFromRequest(req);
    if (!user) return res.status(401).json({ success: false, message: 'Not authenticated.' });

    if (!user.address || !user.address.streetAddress || !user.address.city || !user.address.state || !user.address.pincode) {
      return res.status(403).json({ success: false, message: 'Profile incomplete. Please update your address in the profile tab before listing an item.' });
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
      svg: svg || `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><path d="M9 9h6v6H9z"/></svg>`,
      images: (req.files || []).map(f => ({ data: f.buffer, contentType: f.mimetype }))
    });

    await newListing.save();

    const listingObj = newListing.toObject();
    if (user.address && user.address.city) {
      listingObj.location = `${user.address.city}, ${user.address.state}`;
      listingObj.sellerPincode = user.address.pincode;
    } else {
      listingObj.location = 'Location Unknown';
      listingObj.sellerPincode = null;
    }

    return res.json({ success: true, listing: listingObj });
  } catch (error) {
    console.error('Error creating listing:', error);
    return res.status(500).json({ success: false, message: 'Failed to write listing to database.' });
  }
};

/**
 * Uploads additional images to a listing.
 */
exports.uploadImages = async (req, res) => {
  try {
    const user = await getCurrentUserFromRequest(req);
    if (!user) return res.status(401).json({ success: false, message: 'Not authenticated.' });

    const listingId = Number(req.params.id);
    const listing = await Listing.findOne({ id: listingId });
    if (!listing) return res.status(404).json({ success: false, message: 'Listing not found.' });
    
    if (listing.seller !== user.username) return res.status(403).json({ success: false, message: 'Not authorized to modify this listing.' });

    const newImages = (req.files || []).map(f => ({ data: f.buffer, contentType: f.mimetype }));
    const existing = listing.images || [];
    const combined = existing.concat(newImages).slice(0, 3);
    listing.images = combined;
    await listing.save();

    return res.json({ success: true, listing });
  } catch (error) {
    console.error('Error uploading images:', error);
    return res.status(500).json({ success: false, message: 'Failed to upload images.' });
  }
};

/**
 * Gets all images for a listing as base64 strings.
 */
exports.getImagesBase64 = async (req, res) => {
  try {
    const listingId = Number(req.params.id);
    const listing = await Listing.findOne({ id: listingId });
    if (!listing) return res.status(404).json({ success: false, message: 'Listing not found.' });
    
    const images = listing.images || [];
    if (images.length === 0) return res.status(404).json({ success: false, message: 'No images for this listing.' });
    
    const data = images.map(img => ({
      data: img.data.toString('base64'),
      contentType: img.contentType
    }));
    return res.json({ success: true, images: data });
  } catch (error) {
    console.error('Error fetching images:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve images.' });
  }
};

/**
 * Gets a specific image by index and serves it natively.
 */
exports.getImageByIndex = async (req, res) => {
  try {
    const listingId = Number(req.params.id);
    const index = Number(req.params.index);
    const listing = await Listing.findOne({ id: listingId });
    if (!listing || !listing.images || !listing.images[index]) {
      return res.status(404).json({ success: false, message: 'Image not found.' });
    }
    
    const img = listing.images[index];
    res.setHeader('Content-Type', img.contentType);
    return res.send(img.data);
  } catch (error) {
    console.error('Error fetching image:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve image.' });
  }
};

/**
 * Initiates an email contact to the seller.
 */
exports.contactSeller = async (req, res) => {
  try {
    const user = await getCurrentUserFromRequest(req);
    if (!user) return res.status(401).json({ success: false, message: 'Not authenticated.' });

    const listing = await Listing.findOne({ id: req.params.id });
    if (!listing) return res.status(404).json({ success: false, message: 'Listing not found.' });

    const seller = await User.findOne({ username: listing.seller });
    if (!seller || !seller.email) return res.status(404).json({ success: false, message: 'Seller email not found.' });

    const { sendContactEmail } = require('../utils/mailer');
    const { sharePhone } = req.body || {};
    const buyerPhone = sharePhone ? user.phone : null;
    const result = await sendContactEmail(seller.email, seller.name || seller.username, user.name || user.username, user.email, listing.name, buyerPhone);

    if (result.delivered) {
      if (!listing.contactedBy) listing.contactedBy = [];
      if (!listing.contactedBy.includes(user.username)) {
        listing.contactedBy.push(user.username);
        await listing.save();
      }
      return res.json({ success: true, message: 'Email sent successfully.' });
    } else {
      return res.status(500).json({ success: false, message: 'Failed to send email.' });
    }
  } catch (error) {
    console.error('Error contacting seller:', error);
    return res.status(500).json({ success: false, message: 'Failed to contact seller.' });
  }
};

/**
 * Updates an existing listing text/images.
 */
exports.updateListing = async (req, res) => {
  try {
    const user = await getCurrentUserFromRequest(req);
    if (!user) return res.status(401).json({ success: false, message: 'Not authenticated.' });

    const listingId = Number(req.params.id);
    const listing = await Listing.findOne({ id: listingId });
    if (!listing) return res.status(404).json({ success: false, message: 'Listing not found.' });

    if (listing.seller !== user.username) return res.status(403).json({ success: false, message: 'Not authorized.' });

    const { name, price, condition, category, desc, retainedImageIndices } = req.body;
    if (name) listing.name = name;
    if (price) listing.price = price;
    if (condition) listing.condition = condition;
    if (category) listing.category = category;
    if (desc) listing.desc = desc;

    let retainedIndices = [];
    if (retainedImageIndices !== undefined) {
      try {
        retainedIndices = JSON.parse(retainedImageIndices);
      } catch (e) {
        retainedIndices = String(retainedImageIndices).split(',').map(n => Number(n)).filter(n => !isNaN(n));
      }
    } else {
      retainedIndices = listing.images.map((_, i) => i);
    }

    const updatedImages = [];
    for (let i = 0; i < listing.images.length; i++) {
      if (retainedIndices.includes(i)) updatedImages.push(listing.images[i]);
    }

    const newFiles = req.files || [];
    const appendedImages = newFiles.map(f => ({ data: f.buffer, contentType: f.mimetype }));

    const finalImages = [...updatedImages, ...appendedImages];
    if (finalImages.length > 3) return res.status(400).json({ success: false, message: 'Maximum 3 images allowed.' });

    listing.images = finalImages;

    await listing.save();
    
    const listingObj = listing.toObject();
    if (listingObj.images) listingObj.images = listingObj.images.map(img => ({ contentType: img.contentType }));

    if (user.address && user.address.city) {
      listingObj.location = `${user.address.city}, ${user.address.state}`;
      listingObj.sellerPincode = user.address.pincode;
    } else {
      listingObj.location = 'Location Unknown';
      listingObj.sellerPincode = null;
    }

    return res.json({ success: true, message: 'Listing updated.', listing: listingObj });
  } catch (error) {
    console.error('Error updating listing:', error);
    return res.status(500).json({ success: false, message: 'Failed to update listing.' });
  }
};

/**
 * Deletes a listing.
 */
exports.deleteListing = async (req, res) => {
  try {
    const user = await getCurrentUserFromRequest(req);
    if (!user) return res.status(401).json({ success: false, message: 'Not authenticated.' });

    const listingId = Number(req.params.id);
    const listing = await Listing.findOne({ id: listingId });
    if (!listing) return res.status(404).json({ success: false, message: 'Listing not found.' });

    if (listing.seller !== user.username) return res.status(403).json({ success: false, message: 'Not authorized.' });

    listing.status = 'deleted';
    await listing.save();
    return res.json({ success: true, message: 'Listing deleted.' });
  } catch (error) {
    console.error('Error deleting listing:', error);
    return res.status(500).json({ success: false, message: 'Failed to delete listing.' });
  }
};

/**
 * Marks a listing as sold.
 */
exports.markSold = async (req, res) => {
  try {
    const user = await getCurrentUserFromRequest(req);
    if (!user) return res.status(401).json({ success: false, message: 'Not authenticated.' });

    const listingId = Number(req.params.id);
    const listing = await Listing.findOne({ id: listingId });
    if (!listing) return res.status(404).json({ success: false, message: 'Listing not found.' });

    if (listing.seller !== user.username) return res.status(403).json({ success: false, message: 'Not authorized.' });

    const { soldTo } = req.body;
    const { sendSoldEmail } = require('../utils/mailer');

    if (listing.contactedBy && listing.contactedBy.length > 0) {
      const usersToNotify = listing.contactedBy.filter(u => u !== soldTo);
      for (const username of usersToNotify) {
        const u = await User.findOne({ username });
        if (u && u.email) {
          await sendSoldEmail(u.email, u.name || u.username, listing.name);
        }
      }
    }

    listing.status = 'sold';
    listing.soldTo = soldTo || null;
    await listing.save();
    return res.json({ success: true, message: 'Listing marked as sold.' });
  } catch (error) {
    console.error('Error marking listing sold:', error);
    return res.status(500).json({ success: false, message: 'Failed to mark sold.' });
  }
};

/**
 * Reports a listing.
 */
exports.reportListing = async (req, res) => {
  try {
    const user = await getCurrentUserFromRequest(req);
    if (!user) return res.status(401).json({ success: false, message: 'Not authenticated.' });

    const listingId = Number(req.params.id);
    const listing = await Listing.findOne({ id: listingId });
    if (!listing) return res.status(404).json({ success: false, message: 'Listing not found.' });

    const { reason } = req.body;
    const { sendReportEmail } = require('../utils/mailer');

    await sendReportEmail(listingId, listing.name, user.username, reason);

    return res.json({ success: true, message: 'Listing reported.' });
  } catch (error) {
    console.error('Error reporting listing:', error);
    return res.status(500).json({ success: false, message: 'Failed to report listing.' });
  }
};
