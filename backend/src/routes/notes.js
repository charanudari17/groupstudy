const express = require('express');
const router = express.Router();
const noteController = require('../controllers/noteController');
const { authenticate } = require('../middleware/auth');

// Note routes
router.post('/', authenticate, noteController.createNote);
router.get('/group/:groupId', authenticate, noteController.getGroupNotes);
router.delete('/:id', authenticate, noteController.deleteNote);

module.exports = router;
