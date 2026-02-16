const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Campaign = require('../models/Campaign');
const Donation = require('../models/Donation');
const { auth, isAdmin } = require('../middleware/auth');

// Get all pending NGOs
router.get('/pending-ngos', auth, isAdmin, async (req, res) => {
  try {
    const ngos = await User.find({ role: 'ngo', verified: false })
      .select('-password')
      .sort({ createdAt: -1 });

    res.json(ngos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all verified NGOs
router.get('/verified-ngos', auth, isAdmin, async (req, res) => {
  try {
    const ngos = await User.find({ role: 'ngo', verified: true })
      .select('-password')
      .sort({ createdAt: -1 });

    res.json(ngos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Verify NGO
router.put('/verify-ngo/:ngoId', auth, isAdmin, async (req, res) => {
  try {
    const ngo = await User.findById(req.params.ngoId);

    if (!ngo) {
      return res.status(404).json({ message: 'NGO not found' });
    }

    ngo.verified = true;
    ngo.rejectionReason = undefined;
    await ngo.save();

    res.json({ message: 'NGO verified successfully', ngo });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Reject NGO
router.put('/reject-ngo/:ngoId', auth, isAdmin, async (req, res) => {
  try {
    const { reason } = req.body;
    const ngo = await User.findById(req.params.ngoId);

    if (!ngo) {
      return res.status(404).json({ message: 'NGO not found' });
    }

    ngo.rejectionReason = reason;
    await ngo.save();

    res.json({ message: 'NGO rejected', ngo });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get dashboard stats
router.get('/stats', auth, isAdmin, async (req, res) => {
  try {
    const totalNGOs = await User.countDocuments({ role: 'ngo', verified: true });
    const pendingNGOs = await User.countDocuments({ role: 'ngo', verified: false });
    const totalDonors = await User.countDocuments({ role: 'donor' });
    const totalVolunteers = await User.countDocuments({ role: 'volunteer' });
    const totalCampaigns = await Campaign.countDocuments();
    const activeCampaigns = await Campaign.countDocuments({ status: 'active' });
    const totalDonations = await Donation.countDocuments();
    
    const moneyDonations = await Donation.aggregate([
      { $match: { type: 'money' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const totalMoneyRaised = moneyDonations.length > 0 ? moneyDonations[0].total : 0;

    res.json({
      totalNGOs,
      pendingNGOs,
      totalDonors,
      totalVolunteers,
      totalCampaigns,
      activeCampaigns,
      totalDonations,
      totalMoneyRaised
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
