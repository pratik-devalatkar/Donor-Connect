const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['donor', 'volunteer', 'ngo', 'admin'],
    required: true
  },
  phone: String,
  address: String,
  // NGO specific fields
  ngoName: String,
  registrationNumber: String,
  description: String,
  verified: {
    type: Boolean,
    default: false
  },
  rejectionReason: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('User', userSchema);
