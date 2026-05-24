// Note Model
const pool = require('../db');

const Note = {
    create: async (noteData) => {
        const { group_id, user_id, title, content, file_url } = noteData;
        const query = `
            INSERT INTO notes (group_id, user_id, title, content, file_url)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING id, group_id, user_id, title, content, file_url, created_at
        `;
        const result = await pool.query(query, [group_id, user_id, title, content, file_url]);
        return result.rows[0];
    },

    getGroupNotes: async (groupId) => {
        const query = `
            SELECT n.id, n.title, n.content, n.file_url, n.created_at, u.username, u.full_name
            FROM notes n
            JOIN users u ON n.user_id = u.id
            WHERE n.group_id = $1
            ORDER BY n.created_at DESC
        `;
        const result = await pool.query(query, [groupId]);
        return result.rows;
    },

    update: async (id, noteData) => {
        const { title, content, file_url } = noteData;
        const query = `
            UPDATE notes 
            SET title = $1, content = $2, file_url = $3, updated_at = CURRENT_TIMESTAMP
            WHERE id = $4
            RETURNING id, title, content, file_url
        `;
        const result = await pool.query(query, [title, content, file_url, id]);
        return result.rows[0];
    },

    delete: async (id) => {
        const query = 'DELETE FROM notes WHERE id = $1';
        await pool.query(query, [id]);
    }
};

module.exports = Note;
