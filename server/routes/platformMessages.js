const express = require('express');
const mongoose = require('mongoose');

const PlatformMessage = require('../models/PlatformMessage');
const auth = require('../middleware/auth');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Admin: Create a platform message
router.post('/admin', auth, requireAdmin, async (req, res) => {
  try {
    const { title, message } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        message: 'Title is required'
      });
    }

    if (!message || !message.trim()) {
      return res.status(400).json({
        message: 'Message is required'
      });
    }

    const platformMessage = await PlatformMessage.create({
      title: title.trim(),
      message: message.trim()
    });

    const notificationNamespace = req.app.get('notificationNamespace');
    if (notificationNamespace) {
      notificationNamespace.emit('platformMessage', {
        _id: platformMessage._id,
        title: platformMessage.title,
        message: platformMessage.message,
        createdAt: platformMessage.createdAt,
        updatedAt: platformMessage.updatedAt,
        isRead: false
      });
    }

    res.status(201).json(platformMessage);
  } catch (error) {
    console.error('Create platform message error:', error);

    res.status(500).json({
      message: 'Failed to create platform message'
    });
  }
});

// Admin: Get all platform messages
router.get('/admin/all', auth, requireAdmin, async (req, res) => {
  try {
    const messages = await PlatformMessage.find()
      .sort({ createdAt: -1 });

    res.json(messages);
  } catch (error) {
    console.error('Get admin platform messages error:', error);

    res.status(500).json({
      message: 'Failed to fetch platform messages'
    });
  }
});

// Users: Get platform messages
router.get('/', auth, async (req, res) => {
  try {
    const messages = await PlatformMessage.find()
      .select('+readBy')
      .sort({ createdAt: -1 });

    res.json(messages.map(platformMessage => {
      const message = platformMessage.toObject();
      const isRead = (platformMessage.readBy || []).some(
        userId => userId.toString() === req.user._id.toString()
      );
      delete message.readBy;
      return { ...message, isRead };
    }));
  } catch (error) {
    console.error('Get platform messages error:', error);

    res.status(500).json({
      message: 'Failed to fetch platform messages'
    });
  }
});

// Users: Mark a platform message as read
router.post('/:messageId/read', auth, async (req, res) => {
  try {
    const { messageId } = req.params;

    if (req.user.isAdmin) {
      return res.status(403).json({ message: 'User account required' });
    }

    if (!mongoose.isValidObjectId(messageId)) {
      return res.status(400).json({ message: 'Invalid platform message ID' });
    }

    const platformMessage = await PlatformMessage.findByIdAndUpdate(
      messageId,
      { $addToSet: { readBy: req.user._id } },
      { new: true, select: '_id' }
    );

    if (!platformMessage) {
      return res.status(404).json({ message: 'Platform message not found' });
    }

    res.json({ isRead: true });
  } catch (error) {
    console.error('Mark platform message as read error:', error);

    res.status(500).json({
      message: 'Failed to mark platform message as read'
    });
  }
});

module.exports = router;