const express = require('express');
const router = express.Router();
const groupController = require('../controllers/groupController');
const { authenticate } = require('../middleware/auth');

// Group routes
router.get('/', groupController.getAllGroups);
router.post('/', authenticate, groupController.createGroup);

router.get('/user-groups', authenticate, groupController.getUserGroups);

router.get('/:id', groupController.getGroupById);
router.put('/:id', authenticate, groupController.updateGroup);
router.delete('/:id', authenticate, groupController.deleteGroup);

router.get('/:id/members', groupController.getMembers);
router.post('/:id/members', authenticate, groupController.addMember);
router.delete('/:id/members/:memberId', authenticate, groupController.removeMember);

module.exports = router;
