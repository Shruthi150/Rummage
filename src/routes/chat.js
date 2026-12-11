const express = require('express');
const chatController = require('../controllers/chatController');

const router = express.Router();

router.get('/inbox', chatController.getInbox);
router.get('/:username', chatController.getChatHistory);
router.post('/:username', chatController.sendMessage);

module.exports = router;
