const express = require('express');
const router = express.Router();
const Campaign = require('../models/Campaign');
const { auth, isNGO, isVerifiedNGO } = require('../middleware/auth');
const upload = require('../middleware/upload');
const axios = require('axios');

// Get all campaigns
router.get('/', async (req, res) => {
  try {
    const { category, search } = req.query;
    let query = { status: 'active' };

    if (category && category !== 'All') {
      query.category = category;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const campaigns = await Campaign.find(query)
      .populate('ngo', 'name ngoName email')
      .sort({ createdAt: -1 });

    res.json(campaigns);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get campaign by ID
router.get('/:id', async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id)
      .populate('ngo', 'name ngoName email phone');

    if (!campaign) {
      return res.status(404).json({ message: 'Campaign not found' });
    }

    res.json(campaign);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create campaign (NGO only)
router.post('/', auth, isNGO, isVerifiedNGO, upload.single('image'), async (req, res) => {
  try {
    const { title, description, category, goalAmount, location, endDate } = req.body;

    //edit 
    const geoRes = await axios.get(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(location)}`
    );

    let lat = null, lng = null;

    console.log(geoRes)

    if (geoRes) {
      lat = geoRes.data[0].lat;
      lng = geoRes.data[0].lon;
    }
    //

    const campaign = new Campaign({
      ngo: req.user.userId,
      title,
      description,
      category,
      goalAmount,
      location,
      latitude: lat,
      longitude: lng,
      image: req.file ? `/uploads/${req.file.filename}` : undefined,
      endDate
    });

    await campaign.save();
    const populatedCampaign = await Campaign.findById(campaign._id).populate('ngo', 'name ngoName');

    res.status(201).json(populatedCampaign);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update campaign
router.put('/:id', auth, isNGO, isVerifiedNGO, upload.single('image'), async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id);

    if (!campaign) {
      return res.status(404).json({ message: 'Campaign not found' });
    }

    if (campaign.ngo.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const { title, description, category, goalAmount, location, lat, lng, status, endDate } = req.body;

    campaign.title = title || campaign.title;
    campaign.description = description || campaign.description;
    campaign.category = category || campaign.category;
    campaign.goalAmount = goalAmount || campaign.goalAmount;
    campaign.location = location || campaign.location;
    campaign.status = status || campaign.status;
    campaign.endDate = endDate || campaign.endDate;

    if (lat && lng) {
      campaign.coordinates = { lat: parseFloat(lat), lng: parseFloat(lng) };
    }

    if (req.file) {
      campaign.image = `/uploads/${req.file.filename}`;
    }

    await campaign.save();
    const updatedCampaign = await Campaign.findById(campaign._id).populate('ngo', 'name ngoName');

    res.json(updatedCampaign);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete campaign
router.delete('/:id', auth, isNGO, async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id);

    if (!campaign) {
      return res.status(404).json({ message: 'Campaign not found' });
    }

    if (campaign.ngo.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await Campaign.findByIdAndDelete(req.params.id);

    res.json({ message: 'Campaign deleted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get NGO campaigns
router.get('/ngo/my-campaigns', auth, isNGO, async (req, res) => {
  try {
    const campaigns = await Campaign.find({ ngo: req.user.userId })
      .sort({ createdAt: -1 });

    res.json(campaigns);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
