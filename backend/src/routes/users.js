const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticate } = require('../middleware/auth');

// User routes
router.get('/profile', authenticate, userController.getProfile);
router.put('/profile', authenticate, userController.updateProfile);

router.get('/skills', authenticate, userController.getSkills);
router.post('/skills', authenticate, userController.addSkill);
router.delete('/skills/:skillId', authenticate, userController.deleteSkill);

// User Schedules
router.get('/schedules', authenticate, userController.getSchedules);
router.post('/schedules', authenticate, userController.addSchedule);
router.delete('/schedules/:scheduleId', authenticate, userController.deleteSchedule);

// Search & Discover Users
router.get('/list', authenticate, userController.listUsers);

// Direct Messaging (DMs)
router.get('/conversations', authenticate, userController.getConversations);
router.get('/messages/:otherUserId', authenticate, userController.getDMs);
router.post('/messages', authenticate, userController.sendDM);

// Controller/Admin Side Routes
router.get('/admin/stats', authenticate, userController.getAdminStats);
router.get('/admin/users', authenticate, userController.getAdminUsers);
router.get('/admin/groups', authenticate, userController.getAdminGroups);
router.delete('/admin/groups/:groupId', authenticate, userController.adminDeleteGroup);
router.delete('/admin/users/:userId', authenticate, userController.adminDeleteUser);
router.put('/admin/users/:userId/admin', authenticate, userController.adminToggleAdmin);

module.exports = router;
