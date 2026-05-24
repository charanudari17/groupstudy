const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messageController');
const { authenticate } = require('../middleware/auth');

// Message routes
router.post('/', authenticate, messageController.sendMessage);
router.get('/:groupId', messageController.getGroupMessages);
router.delete('/:id', authenticate, messageController.deleteMessage);

module.exports = router;
