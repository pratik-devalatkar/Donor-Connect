const express = require('express');
const router = express.Router();
const Razorpay = require('razorpay');
const crypto = require('crypto');
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const Donation = require('../models/Donation');
const Campaign = require('../models/Campaign');
const { auth } = require('../middleware/auth');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

// Create order for monetary donation
router.post('/create-order', auth, async (req, res) => {
  try {
    const { amount, campaignId } = req.body;

    const options = {
      amount: amount * 100, // amount in paise
      currency: 'INR',
      receipt: `receipt_${Date.now()}`
    };

    const order = await razorpay.orders.create(options);

    res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error creating order' });
  }
});

// Verify payment and save donation
router.post('/verify-payment', auth, async (req, res) => {
  try {
    const { orderId, paymentId, signature, campaignId, amount } = req.body;

    const body = orderId + '|' + paymentId;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest('hex');

    if (expectedSignature === signature) {
      // Payment verified, save donation
      const donation = new Donation({
        donor: req.user.userId,
        campaign: campaignId,
        type: 'money',
        amount,
        paymentId,
        orderId,
        signature,
        status: 'completed'
      });

      await donation.save();

      // Update campaign raised amount
      await Campaign.findByIdAndUpdate(campaignId, {
        $inc: { raisedAmount: amount }
      });

      // Generate certificate
      const certificatePath = await generateCertificate(donation._id);
      donation.certificate = certificatePath;
      await donation.save();

      const populatedDonation = await Donation.findById(donation._id)
        .populate('campaign', 'title')
        .populate('donor', 'name email');

      res.json({ success: true, donation: populatedDonation });
    } else {
      res.status(400).json({ success: false, message: 'Invalid signature' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Submit item donation
router.post('/item-donation', auth, async (req, res) => {
  try {
    const { campaignId, itemName, itemDescription, itemQuantity, itemCondition } = req.body;

    const donation = new Donation({
      donor: req.user.userId,
      campaign: campaignId,
      type: 'item',
      itemName,
      itemDescription,
      itemQuantity,
      itemCondition,
      status: 'completed'
    });

    await donation.save();

    // Generate certificate
    const certificatePath = await generateCertificate(donation._id);
    donation.certificate = certificatePath;
    await donation.save();

    const populatedDonation = await Donation.findById(donation._id)
      .populate('campaign', 'title')
      .populate('donor', 'name email');

    res.status(201).json(populatedDonation);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user donations
router.get('/my-donations', auth, async (req, res) => {
  try {
    const donations = await Donation.find({ donor: req.user.userId })
      .populate('campaign', 'title image ngo')
      .populate({
        path: 'campaign',
        populate: {
          path: 'ngo',
          select: 'ngoName name'
        }
      })
      .sort({ createdAt: -1 });

    res.json(donations);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get campaign donations (NGO)
router.get('/campaign/:campaignId', auth, async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.campaignId);
    
    if (!campaign) {
      return res.status(404).json({ message: 'Campaign not found' });
    }

    if (campaign.ngo.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const donations = await Donation.find({ campaign: req.params.campaignId })
      .populate('donor', 'name email phone')
      .sort({ createdAt: -1 });

    res.json(donations);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all donations for NGO's campaigns
router.get('/ngo/all-donations', auth, async (req, res) => {
  try {
    // Get all campaigns for this NGO
    const campaigns = await Campaign.find({ ngo: req.user.userId }).select('_id');
    const campaignIds = campaigns.map(c => c._id);

    // Get all donations for these campaigns
    const donations = await Donation.find({ campaign: { $in: campaignIds } })
      .populate('donor', 'name email phone')
      .populate('campaign', 'title')
      .sort({ createdAt: -1 });

    res.json(donations);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Download certificate
router.get('/certificate/:donationId', auth, async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.donationId)
      .populate('donor', 'name')
      .populate('campaign', 'title');

    if (!donation) {
      return res.status(404).json({ message: 'Donation not found' });
    }

    if (donation.donor._id.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (donation.certificate) {
      const certificatePath = path.join(__dirname, '..', donation.certificate);
      res.download(certificatePath);
    } else {
      res.status(404).json({ message: 'Certificate not found' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Generate certificate function
async function generateCertificate(donationId) {
  const donation = await Donation.findById(donationId)
    .populate('donor', 'name')
    .populate('campaign', 'title');

  const certificatesDir = path.join(__dirname, '../uploads/certificates');
  if (!fs.existsSync(certificatesDir)) {
    fs.mkdirSync(certificatesDir, { recursive: true });
  }

  const fileName = `certificate_${donationId}.pdf`;
  const filePath = path.join(certificatesDir, fileName);

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const stream = fs.createWriteStream(filePath);

    doc.pipe(stream);

    // Certificate design
    doc.fontSize(30).font('Helvetica-Bold').text('CERTIFICATE OF DONATION', { align: 'center' });
    doc.moveDown(2);

    doc.fontSize(14).font('Helvetica').text('This is to certify that', { align: 'center' });
    doc.moveDown(0.5);

    doc.fontSize(20).font('Helvetica-Bold').text(donation.donor.name, { align: 'center' });
    doc.moveDown(0.5);

    doc.fontSize(14).font('Helvetica').text('has generously contributed', { align: 'center' });
    doc.moveDown(0.5);

    if (donation.type === 'money') {
      doc.fontSize(18).font('Helvetica-Bold').text(`₹${donation.amount}`, { align: 'center' });
    } else {
      doc.fontSize(18).font('Helvetica-Bold').text(`${donation.itemQuantity} ${donation.itemName}`, { align: 'center' });
    }
    doc.moveDown(0.5);

    doc.fontSize(14).font('Helvetica').text('to the campaign', { align: 'center' });
    doc.moveDown(0.5);

    doc.fontSize(16).font('Helvetica-Bold').text(donation.campaign.title, { align: 'center' });
    doc.moveDown(2);

    doc.fontSize(12).font('Helvetica').text(`Date: ${new Date(donation.createdAt).toLocaleDateString()}`, { align: 'center' });
    doc.moveDown(0.5);
    doc.text(`Donation ID: ${donationId}`, { align: 'center' });
    doc.moveDown(2);

    doc.fontSize(14).font('Helvetica-Bold').text('Thank you for your contribution!', { align: 'center' });

    doc.end();

    stream.on('finish', () => {
      resolve(`/uploads/certificates/${fileName}`);
    });

    stream.on('error', reject);
  });
}

module.exports = router;
