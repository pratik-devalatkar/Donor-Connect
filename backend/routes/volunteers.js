const express = require('express');
const router = express.Router();
const VolunteerRequest = require('../models/VolunteerRequest');
const Campaign = require('../models/Campaign');
const { auth, isVolunteer, isNGO } = require('../middleware/auth');

// Submit volunteer request
router.post('/request', auth, async (req, res) => {
  try {
    const { campaignId, message } = req.body;

    // Check if already requested
    const existingRequest = await VolunteerRequest.findOne({
      volunteer: req.user.userId,
      campaign: campaignId
    });

    if (existingRequest) {
      return res.status(400).json({ message: 'You have already submitted a request for this campaign' });
    }

    const request = new VolunteerRequest({
      volunteer: req.user.userId,
      campaign: campaignId,
      message
    });

    await request.save();

    const populatedRequest = await VolunteerRequest.findById(request._id)
      .populate('campaign', 'title')
      .populate('volunteer', 'name email phone');

    res.status(201).json(populatedRequest);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get volunteer's requests
router.get('/my-requests', auth, async (req, res) => {
  try {
    const requests = await VolunteerRequest.find({ volunteer: req.user.userId })
      .populate('campaign', 'title image ngo')
      .populate({
        path: 'campaign',
        populate: {
          path: 'ngo',
          select: 'ngoName name'
        }
      })
      .sort({ createdAt: -1 });

    res.json(requests);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get campaign volunteer requests (NGO)
router.get('/campaign/:campaignId', auth, isNGO, async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.campaignId);
    
    if (!campaign) {
      return res.status(404).json({ message: 'Campaign not found' });
    }

    if (campaign.ngo.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const requests = await VolunteerRequest.find({ campaign: req.params.campaignId })
      .populate('volunteer', 'name email phone address')
      .sort({ createdAt: -1 });

    res.json(requests);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all volunteer requests for NGO
router.get('/ngo/all-requests', auth, isNGO, async (req, res) => {
  try {
    const campaigns = await Campaign.find({ ngo: req.user.userId }).select('_id');
    const campaignIds = campaigns.map(c => c._id);

    const requests = await VolunteerRequest.find({ campaign: { $in: campaignIds } })
      .populate('volunteer', 'name email phone')
      .populate('campaign', 'title')
      .sort({ createdAt: -1 });

    res.json(requests);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Respond to volunteer request (NGO)
router.put('/respond/:requestId', auth, isNGO, async (req, res) => {
  try {
    const { status, responseMessage } = req.body;

    const request = await VolunteerRequest.findById(req.params.requestId)
      .populate('campaign');

    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    if (request.campaign.ngo.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    request.status = status;
    request.responseMessage = responseMessage;
    request.respondedAt = Date.now();

    await request.save();

    const updatedRequest = await VolunteerRequest.findById(request._id)
      .populate('volunteer', 'name email phone')
      .populate('campaign', 'title');

    res.json(updatedRequest);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
