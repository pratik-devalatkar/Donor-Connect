const mongoose = require('mongoose');

const donationSchema = new mongoose.Schema({
  donor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  campaign: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Campaign',
    required: true
  },
  type: {
    type: String,
    enum: ['money', 'item'],
    required: true
  },
  // For monetary donations
  amount: Number,
  paymentId: String,
  orderId: String,
  signature: String,
  // For item donations
  itemName: String,
  itemDescription: String,
  itemQuantity: Number,
  itemCondition: String,
  // Common fields
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed'],
    default: 'completed'
  },
  certificate: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Donation', donationSchema);
