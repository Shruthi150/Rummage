const mongoose = require('mongoose');

const ListingSchema = new mongoose.Schema({
  id: { type: Number, required: true, unique: true, index: true },
  name: { type: String, required: true },
  category: { type: String, required: true },
  price: { type: String, required: true },
  condition: { type: String, required: true },
  desc: { type: String, required: true },
  seller: { type: String, required: true },
  colorClass: { type: String, required: true },
  svg: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Listing', ListingSchema);
