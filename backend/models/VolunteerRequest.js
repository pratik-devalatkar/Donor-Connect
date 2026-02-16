const mongoose = require('mongoose');

const volunteerRequestSchema = new mongoose.Schema({
  volunteer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  campaign: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Campaign',
    required: true
  },
  message: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'rejected'],
    default: 'pending'
  },
  responseMessage: String,
  createdAt: {
    type: Date,
    default: Date.now
  },
  respondedAt: Date
});

module.exports = mongoose.model('VolunteerRequest', volunteerRequestSchema);
