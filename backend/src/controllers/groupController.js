const StudyGroup = require('../models/StudyGroup');

// Create group
const createGroup = async (req, res) => {
    try {
        const userId = req.userId;
        const { name, description, subject, maxMembers, mode, meetingLocation } = req.body;

        if (!name || !subject) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const group = await StudyGroup.create({
            name,
            description,
            subject,
            creator_id: userId,
            max_members: maxMembers || 10,
            mode: mode || 'hybrid',
            meeting_location: meetingLocation
        });

        // Add creator as admin
        await StudyGroup.addMember(group.id, userId, 'admin');

        res.status(201).json({
            message: 'Group created successfully',
            group
        });
    } catch (error) {
        console.error('Create group error:', error);
        res.status(500).json({ error: 'Error creating group' });
    }
};

// Get all groups
const getAllGroups = async (req, res) => {
    try {
        const { subject, mode } = req.query;

        const groups = await StudyGroup.getAll({
            subject,
            mode
        });

        res.json({ groups });
    } catch (error) {
        console.error('Get all groups error:', error);
        res.status(500).json({ error: 'Error fetching groups' });
    }
};

// Get group by ID
const getGroupById = async (req, res) => {
    try {
        const { id } = req.params;
        const group = await StudyGroup.findById(id);

        if (!group) {
            return res.status(404).json({ error: 'Group not found' });
        }

        const members = await StudyGroup.getMembers(id);

        res.json({
            group: {
                ...group,
                members
            }
        });
    } catch (error) {
        console.error('Get group error:', error);
        res.status(500).json({ error: 'Error fetching group' });
    }
};

// Update group
const updateGroup = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description, subject, mode, meetingLocation, maxMembers } = req.body;

        // Check if group exists
        const group = await StudyGroup.findById(id);
        if (!group) {
            return res.status(404).json({ error: 'Group not found' });
        }

        // Check if user is admin
        const members = await StudyGroup.getMembers(id);
        const isAdmin = members.some(m => m.user_id === req.userId && m.role === 'admin');

        if (!isAdmin) {
            return res.status(403).json({ error: 'Only admins can update group' });
        }

        const updatedGroup = await StudyGroup.update(id, {
            name,
            description,
            subject,
            mode,
            meeting_location: meetingLocation,
            max_members: maxMembers
        });

        res.json({
            message: 'Group updated successfully',
            group: updatedGroup
        });
    } catch (error) {
        console.error('Update group error:', error);
        res.status(500).json({ error: 'Error updating group' });
    }
};

// Delete group
const deleteGroup = async (req, res) => {
    try {
        const { id } = req.params;

        const group = await StudyGroup.findById(id);
        if (!group) {
            return res.status(404).json({ error: 'Group not found' });
        }

        if (group.creator_id !== req.userId) {
            return res.status(403).json({ error: 'Only creator can delete group' });
        }

        await StudyGroup.delete(id);

        res.json({ message: 'Group deleted successfully' });
    } catch (error) {
        console.error('Delete group error:', error);
        res.status(500).json({ error: 'Error deleting group' });
    }
};

// Get user's groups
const getUserGroups = async (req, res) => {
    try {
        const userId = req.userId;
        const groups = await StudyGroup.getUserGroups(userId);

        res.json({ groups });
    } catch (error) {
        console.error('Get user groups error:', error);
        res.status(500).json({ error: 'Error fetching user groups' });
    }
};

// Add member to group
const addMember = async (req, res) => {
    try {
        const { id } = req.params;
        const { userId } = req.body;

        const group = await StudyGroup.findById(id);
        if (!group) {
            return res.status(404).json({ error: 'Group not found' });
        }

        const member = await StudyGroup.addMember(id, userId, 'member');

        res.status(201).json({
            message: 'Member added successfully',
            member
        });
    } catch (error) {
        console.error('Add member error:', error);
        res.status(500).json({ error: 'Error adding member' });
    }
};

// Remove member from group
const removeMember = async (req, res) => {
    try {
        const { id, memberId } = req.params;

        await StudyGroup.removeMember(id, memberId);

        res.json({ message: 'Member removed successfully' });
    } catch (error) {
        console.error('Remove member error:', error);
        res.status(500).json({ error: 'Error removing member' });
    }
};

// Get group members
const getMembers = async (req, res) => {
    try {
        const { id } = req.params;
        const members = await StudyGroup.getMembers(id);

        res.json({ members });
    } catch (error) {
        console.error('Get members error:', error);
        res.status(500).json({ error: 'Error fetching members' });
    }
};

module.exports = {
    createGroup,
    getAllGroups,
    getGroupById,
    updateGroup,
    deleteGroup,
    getUserGroups,
    addMember,
    removeMember,
    getMembers
};
