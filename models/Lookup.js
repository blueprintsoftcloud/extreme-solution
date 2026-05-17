const mongoose = require('mongoose');

const lookupSchema = new mongoose.Schema({
  type:   { type: String, required: true, index: true }, // 'complaint' | 'accessory'
  values: [{ type: String, trim: true }],
}, { timestamps: true });

module.exports = mongoose.model('Lookup', lookupSchema);
