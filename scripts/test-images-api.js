require('dotenv').config();
const mongoose = require('mongoose');
const Listing = require('../src/models/Listing');

async function runTest() {
  if (!process.env.MONGODB_URI) {
    console.error('MONGODB_URI is not set in env');
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB.');

    // Find a listing with images
    const listingWithImages = await Listing.findOne({ 'images.0': { $exists: true } });
    if (!listingWithImages) {
      console.error('Could not find any listings with images in MongoDB. Run node scripts/seed.js first.');
      process.exit(1);
    }
    console.log(`Found listing ${listingWithImages.id} with ${listingWithImages.images.length} images.`);

    // Fetch from localhost server
    const url = `http://localhost:3000/api/listings/${listingWithImages.id}/images`;
    console.log(`Sending GET request to ${url}...`);
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`HTTP Error: ${res.status}`);
    }

    const json = await res.json();
    if (!json.success || !Array.isArray(json.images)) {
      throw new Error(`Invalid response structure: ${JSON.stringify(json)}`);
    }

    console.log('GET /listings/:id/images returned success: true');
    console.log(`Number of images returned: ${json.images.length}`);
    
    // Assert images structure and base64
    const firstImg = json.images[0];
    if (!firstImg.data || !firstImg.contentType) {
      throw new Error('Image object missing data or contentType');
    }
    console.log(`First image content type: ${firstImg.contentType}`);
    console.log(`First image data length: ${firstImg.data.length} characters`);
    
    // Try to decode base64 to ensure it is valid
    const buffer = Buffer.from(firstImg.data, 'base64');
    if (buffer.length === 0) {
      throw new Error('Decoded base64 buffer is empty');
    }
    console.log(`Decoded buffer size: ${buffer.length} bytes`);
    console.log('Assertion PASSED: Image retrieval test successful!');
    process.exit(0);
  } catch (err) {
    console.error('Test FAILED:', err);
    process.exit(1);
  }
}

runTest();
