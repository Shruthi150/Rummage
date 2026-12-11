const multer = require('multer');
const path = require('path');

// Destination folder for uploads
const uploadDir = path.join(__dirname, '..', '..', 'public', 'uploads');

const storage = multer.memoryStorage();

// Limit to 3 files, accept any image mime type
const upload = multer({
  storage,
  limits: { files: 3, fileSize: 5 * 1024 * 1024 },
  fileFilter: function (req, file, cb) {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  }
});

module.exports = upload;
