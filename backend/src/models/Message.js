// Message Model
const pool = require('../db');

const Message = {
    create: async (messageData) => {
        const { group_id, user_id, content } = messageData;
        const query = `
            INSERT INTO messages (group_id, user_id, content)
            VALUES ($1, $2, $3)
            RETURNING id, group_id, user_id, content, created_at
        `;
        const result = await pool.query(query, [group_id, user_id, content]);
        return result.rows[0];
    },

    getGroupMessages: async (groupId, limit = 50) => {
        const query = `
            SELECT m.id, m.content, m.created_at, m.user_id, u.username, u.full_name, u.profile_picture_url
            FROM messages m
            JOIN users u ON m.user_id = u.id
            WHERE m.group_id = $1
            ORDER BY m.created_at DESC
            LIMIT $2
        `;
        const result = await pool.query(query, [groupId, limit]);
        return result.rows.reverse();
    },

    delete: async (id) => {
        const query = 'DELETE FROM messages WHERE id = $1';
        await pool.query(query, [id]);
    }
};

module.exports = Message;
