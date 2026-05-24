const Message = require('../models/Message');

// Send message
const sendMessage = async (req, res) => {
    try {
        const userId = req.userId;
        const { groupId, content } = req.body;

        if (!groupId || !content) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const message = await Message.create({
            group_id: groupId,
            user_id: userId,
            content
        });

        res.status(201).json({
            message: 'Message sent successfully',
            data: message
        });
    } catch (error) {
        console.error('Send message error:', error);
        res.status(500).json({ error: 'Error sending message' });
    }
};

// Get group messages
const getGroupMessages = async (req, res) => {
    try {
        const { groupId } = req.params;
        const limit = req.query.limit || 50;

        const messages = await Message.getGroupMessages(groupId, limit);

        res.json({ messages });
    } catch (error) {
        console.error('Get messages error:', error);
        res.status(500).json({ error: 'Error fetching messages' });
    }
};

// Delete message
const deleteMessage = async (req, res) => {
    try {
        const { id } = req.params;

        await Message.delete(id);

        res.json({ message: 'Message deleted successfully' });
    } catch (error) {
        console.error('Delete message error:', error);
        res.status(500).json({ error: 'Error deleting message' });
    }
};

module.exports = {
    sendMessage,
    getGroupMessages,
    deleteMessage
};
