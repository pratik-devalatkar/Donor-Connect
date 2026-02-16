const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const { auth } = require('../middleware/auth');

// Get conversations list
router.get('/conversations', auth, async (req, res) => {
  try {
    const userId = req.user.userId;

    const messages = await Message.find({
      $or: [{ sender: userId }, { recipient: userId }]
    })
      .populate('sender', 'name ngoName role')
      .populate('recipient', 'name ngoName role')
      .populate('campaign', 'title')
      .sort({ createdAt: -1 });

    // Get unique conversations
    const conversationsMap = new Map();
    
    messages.forEach(msg => {
      const otherUserId = msg.sender._id.toString() === userId ? 
        msg.recipient._id.toString() : msg.sender._id.toString();
      
      if (!conversationsMap.has(otherUserId)) {
        conversationsMap.set(otherUserId, {
          user: msg.sender._id.toString() === userId ? msg.recipient : msg.sender,
          lastMessage: msg.message,
          lastMessageTime: msg.createdAt,
          campaign: msg.campaign,
          unread: !msg.read && msg.recipient._id.toString() === userId
        });
      }
    });

    const conversations = Array.from(conversationsMap.values());
    res.json(conversations);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// IMPORTANT: This route must come BEFORE /:userId route
// Get available users to chat with
router.get('/available-users', auth, async (req, res) => {
  try {
    const currentUserId = req.user.userId;
    const User = require('../models/User');
    
    // Get all users except current user
    // Show donors/volunteers if current user is NGO
    // Show NGOs if current user is donor/volunteer
    let query = { _id: { $ne: currentUserId } };
    
    if (req.user.role === 'ngo') {
      query.role = { $in: ['donor', 'volunteer'] };
    } else if (req.user.role === 'donor' || req.user.role === 'volunteer') {
      query.role = 'ngo';
      query.verified = true; // Only show verified NGOs
    } else if (req.user.role === 'admin') {
      query.role = { $in: ['ngo', 'donor', 'volunteer'] };
    }
    
    const users = await User.find(query)
      .select('name email ngoName role')
      .limit(50);
    
    res.json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get messages with specific user
router.get('/:userId', auth, async (req, res) => {
  try {
    const currentUserId = req.user.userId;
    const otherUserId = req.params.userId;

    const messages = await Message.find({
      $or: [
        { sender: currentUserId, recipient: otherUserId },
        { sender: otherUserId, recipient: currentUserId }
      ]
    })
      .populate('sender', 'name ngoName role')
      .populate('recipient', 'name ngoName role')
      .populate('campaign', 'title')
      .sort({ createdAt: 1 });

    // Mark messages as read
    await Message.updateMany(
      { sender: otherUserId, recipient: currentUserId, read: false },
      { read: true }
    );

    res.json(messages);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Send message
router.post('/', auth, async (req, res) => {
  try {
    const { recipient, message, campaignId } = req.body;

    const newMessage = new Message({
      sender: req.user.userId,
      recipient,
      message,
      campaign: campaignId || undefined
    });

    await newMessage.save();

    const populatedMessage = await Message.findById(newMessage._id)
      .populate('sender', 'name ngoName role')
      .populate('recipient', 'name ngoName role')
      .populate('campaign', 'title');

    res.status(201).json(populatedMessage);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
