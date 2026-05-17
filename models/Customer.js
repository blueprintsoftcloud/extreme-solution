const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
  name:     { type: String, required: true, trim: true },
  phone:    { type: String, required: true, trim: true, index: true },
  phone2:   { type: String, trim: true },
  address:  { type: String, trim: true },
  type:     { type: String, enum: ['Individual', 'Shop'], default: 'Individual' },
  shopName: { type: String, trim: true },  // if type === 'Shop'
  gstin:    { type: String, trim: true },
  email:    { type: String, trim: true },
  notes:    { type: String },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

// text index for fast search
customerSchema.index({ name: 'text', phone: 'text', shopName: 'text' });

module.exports = mongoose.model('Customer', customerSchema);
