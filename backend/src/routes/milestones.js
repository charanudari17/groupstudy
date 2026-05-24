const express = require('express');
const router = express.Router();
const milestoneController = require('../controllers/milestoneController');
const { authenticate } = require('../middleware/auth');

// Milestone routes
router.post('/', authenticate, milestoneController.createMilestone);
router.get('/group/:groupId', authenticate, milestoneController.getGroupMilestones);
router.patch('/:id/toggle', authenticate, milestoneController.toggleMilestone);
router.delete('/:id', authenticate, milestoneController.deleteMilestone);

module.exports = router;
