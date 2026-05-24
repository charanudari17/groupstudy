const Milestone = require('../models/Milestone');

// Create a milestone in a group
const createMilestone = async (req, res) => {
    try {
        const { groupId, title, description, targetDate } = req.body;

        if (!groupId || !title) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const milestone = await Milestone.create({
            group_id: groupId,
            title,
            description,
            target_date: targetDate
        });

        res.status(201).json({
            message: 'Milestone created successfully',
            milestone
        });
    } catch (error) {
        console.error('Create milestone error:', error);
        res.status(500).json({ error: 'Error creating milestone' });
    }
};

// Get milestones for a group
const getGroupMilestones = async (req, res) => {
    try {
        const { groupId } = req.params;
        const milestones = await Milestone.getGroupMilestones(groupId);
        res.json({ milestones });
    } catch (error) {
        console.error('Get milestones error:', error);
        res.status(500).json({ error: 'Error fetching milestones' });
    }
};

// Toggle milestone completion
const toggleMilestone = async (req, res) => {
    try {
        const { id } = req.params;
        const milestone = await Milestone.toggle(id);
        if (!milestone) {
            return res.status(404).json({ error: 'Milestone not found' });
        }
        res.json({
            message: 'Milestone toggled successfully',
            milestone
        });
    } catch (error) {
        console.error('Toggle milestone error:', error);
        res.status(500).json({ error: 'Error toggling milestone' });
    }
};

// Delete milestone
const deleteMilestone = async (req, res) => {
    try {
        const { id } = req.params;
        await Milestone.delete(id);
        res.json({ message: 'Milestone deleted successfully' });
    } catch (error) {
        console.error('Delete milestone error:', error);
        res.status(500).json({ error: 'Error deleting milestone' });
    }
};

module.exports = {
    createMilestone,
    getGroupMilestones,
    toggleMilestone,
    deleteMilestone
};
