const Note = require('../models/Note');

// Create note in a study group
const createNote = async (req, res) => {
    try {
        const userId = req.userId;
        const { groupId, title, content, fileUrl } = req.body;

        if (!groupId || !title) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const note = await Note.create({
            group_id: groupId,
            user_id: userId,
            title,
            content,
            file_url: fileUrl
        });

        res.status(201).json({
            message: 'Note created successfully',
            note
        });
    } catch (error) {
        console.error('Create note error:', error);
        res.status(500).json({ error: 'Error creating note' });
    }
};

// Get all notes for a study group
const getGroupNotes = async (req, res) => {
    try {
        const { groupId } = req.params;
        const notes = await Note.getGroupNotes(groupId);
        res.json({ notes });
    } catch (error) {
        console.error('Get group notes error:', error);
        res.status(500).json({ error: 'Error fetching notes' });
    }
};

// Delete a note
const deleteNote = async (req, res) => {
    try {
        const { id } = req.params;
        // In a real application, you'd check if the user is the author or admin of the group.
        // For simplicity in Phase 1/2 we delete directly.
        await Note.delete(id);
        res.json({ message: 'Note deleted successfully' });
    } catch (error) {
        console.error('Delete note error:', error);
        res.status(500).json({ error: 'Error deleting note' });
    }
};

module.exports = {
    createNote,
    getGroupNotes,
    deleteNote
};
