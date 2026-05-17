const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  jobId: { type: String, unique: true },

  // Customer
  customerName: { type: String, required: true, trim: true },
  phone: { type: String, required: true },
  address: { type: String },

  // Device
  brand: { type: String, required: true },
  model: { type: String, required: true },
  colour: { type: String },
  serialNo: { type: String },
  serialNo2: { type: String },
  accessories: { type: String },
  deviceState: { type: String },

  // Service
  complaint: { type: String, required: true },
  estimatedCost: { type: Number, default: 0 },
  warrantyType: { type: String, enum: ['Warranty', 'Out of Warranty', 'Non Warranty'], default: 'Non Warranty' },

  // Assignment
  technician: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  technicianName: { type: String },

  // Status
  status: {
    type: String,
    enum: ['Pending', 'In Progress', 'Completed', 'Delivered', 'Returned'],
    default: 'Pending',
  },

  // Job Done
  jobDoneDate: { type: Date },
  jobRemarks: { type: String },
  serviceCharge: { type: Number, default: 0 },

  // Return
  returnReason: { type: String },
  returnedAt:   { type: Date },
  returnedBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

  // Spares consumed
  spares: [{
    productId: String,
    productName: String,
    quantity: Number,
    rate: Number,
    gstRate: Number,
    amount: Number,
  }],

  // Payment
  payment: {
    amount: { type: Number, default: 0 },
    mode: { type: String, enum: ['Cash', 'UPI', 'Credit', 'Card', ''] , default: '' },
    status: { type: String, enum: ['Pending', 'Paid'], default: 'Pending' },
    paidAt: { type: Date },
  },

  // Delivery
  deliveredAt: { type: Date },
  invoiceNo: { type: String },

  // Meta
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  series: { type: String, default: 'DEFAULT' },
}, { timestamps: true });

// Auto-generate jobId before saving new doc
jobSchema.pre('save', async function (next) {
  if (!this.isNew) return next();
  const count = await mongoose.model('Job').countDocuments();
  const seq = String(count + 1).padStart(5, '0');
  const fy = getFY();
  this.jobId = `JOB${seq}/${fy}`;
  next();
});

function getFY() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const startYear = month >= 4 ? year : year - 1;
  const endYear = String(startYear + 1).slice(-2);
  return `${String(startYear).slice(-2)}-${endYear}`;
}

module.exports = mongoose.model('Job', jobSchema);
