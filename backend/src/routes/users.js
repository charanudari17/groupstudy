const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticate } = require('../middleware/auth');

// User routes
router.get('/profile', authenticate, userController.getProfile);
router.put('/profile', authenticate, userController.updateProfile);

router.get('/skills', authenticate, userController.getSkills);
router.post('/skills', authenticate, userController.addSkill);

module.exports = router;
