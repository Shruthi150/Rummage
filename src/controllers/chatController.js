/**
 * @file chatController.js
 * @description Controller for fetching conversations and sending messages between users.
 */

const Message = require('../models/Message');
const { getCurrentUserFromRequest } = require('../utils/current-user');

/**
 * Retrieves the user's inbox containing the latest message of each conversation.
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
exports.getInbox = async (req, res) => {
  try {
    const currentUser = await getCurrentUserFromRequest(req);
    if (!currentUser) return res.status(401).json({ success: false, message: 'Unauthorized' });

    const messages = await Message.find({ participants: currentUser.username }).sort({ timestamp: -1 }).lean();
    
    const inboxMap = new Map();
    messages.forEach(msg => {
      const otherUser = msg.participants.find(p => p !== currentUser.username) || currentUser.username;
      if (!inboxMap.has(otherUser)) {
        inboxMap.set(otherUser, msg);
      }
    });
    
    const inbox = Array.from(inboxMap.entries()).map(([username, msg]) => ({
      username,
      latestMessage: msg.content,
      timestamp: msg.timestamp
    }));
    
    res.json({ success: true, inbox });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * Retrieves the full chat history with a specific target user.
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
exports.getChatHistory = async (req, res) => {
  try {
    const currentUser = await getCurrentUserFromRequest(req);
    if (!currentUser) return res.status(401).json({ success: false, message: 'Unauthorized' });

    const targetUser = req.params.username;
    
    const messages = await Message.find({
      participants: { $all: [currentUser.username, targetUser] }
    }).sort({ timestamp: 1 }).lean();
    
    res.json({ success: true, messages });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * Sends a message to a specific target user.
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
exports.sendMessage = async (req, res) => {
  try {
    const currentUser = await getCurrentUserFromRequest(req);
    if (!currentUser) return res.status(401).json({ success: false, message: 'Unauthorized' });

    const targetUser = req.params.username;
    const { content } = req.body;
    
    if (!content || !content.trim()) {
      return res.status(400).json({ success: false, message: 'Message content is required.' });
    }

    const newMsg = await Message.create({
      participants: [currentUser.username, targetUser],
      sender: currentUser.username,
      content: content.trim()
    });
    
    res.json({ success: true, message: newMsg });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
