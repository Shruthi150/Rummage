const express = require('express');
const upload = require('../middleware/upload');
const listingController = require('../controllers/listingController');

const router = express.Router();

router.get('/', listingController.getListings);
router.post('/', upload.array('images', 3), listingController.createListing);
router.post('/upload/:id', upload.array('images', 3), listingController.uploadImages);
router.get('/:id/images', listingController.getImagesBase64);
router.get('/:id/image/:index', listingController.getImageByIndex);
router.post('/:id/contact', listingController.contactSeller);
router.put('/:id', upload.array('images', 3), listingController.updateListing);
router.delete('/:id', listingController.deleteListing);
router.post('/:id/sold', listingController.markSold);
router.post('/:id/report', listingController.reportListing);

module.exports = router;