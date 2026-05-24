// User Model
const pool = require('../db');

const User = {
    create: async (userData) => {
        const { username, email, password, full_name, preferred_mode } = userData;
        const query = `
            INSERT INTO users (username, email, password, full_name, preferred_mode, profile_picture_url, is_admin)
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            RETURNING id, username, email, full_name, profile_picture_url, is_admin, created_at
        `;
        const result = await pool.query(query, [
            username, 
            email, 
            password, 
            full_name, 
            preferred_mode, 
            userData.profile_picture_url || null,
            userData.is_admin || false
        ]);
        return result.rows[0];
    },

    findByEmail: async (email) => {
        const query = 'SELECT * FROM users WHERE email = $1';
        const result = await pool.query(query, [email]);
        return result.rows[0];
    },

    findById: async (id) => {
        const query = 'SELECT id, username, email, full_name, bio, preferred_mode, profile_picture_url, is_admin, created_at FROM users WHERE id = $1';
        const result = await pool.query(query, [id]);
        return result.rows[0];
    },

    update: async (id, userData) => {
        const { full_name, bio, preferred_mode, profile_picture_url } = userData;
        const query = `
            UPDATE users 
            SET full_name = $1, bio = $2, preferred_mode = $3, profile_picture_url = $4, updated_at = CURRENT_TIMESTAMP
            WHERE id = $5
            RETURNING id, username, email, full_name, bio, preferred_mode, profile_picture_url, is_admin
        `;
        const result = await pool.query(query, [full_name, bio, preferred_mode, profile_picture_url, id]);
        return result.rows[0];
    },

    addSkill: async (userId, skillName, proficiency) => {
        const query = `
            INSERT INTO user_skills (user_id, skill_name, proficiency)
            VALUES ($1, $2, $3)
            RETURNING id, skill_name, proficiency
        `;
        const result = await pool.query(query, [userId, skillName, proficiency]);
        return result.rows[0];
    },

    getSkills: async (userId) => {
        const query = 'SELECT id, skill_name, proficiency FROM user_skills WHERE user_id = $1';
        const result = await pool.query(query, [userId]);
        return result.rows;
    },

    removeSkill: async (userId, skillId) => {
        const query = 'DELETE FROM user_skills WHERE id = $1 AND user_id = $2';
        await pool.query(query, [skillId, userId]);
        return true;
    },

    // --- Extended Features: User Search ---
    searchUsers: async (userId, searchQuery) => {
        const q = `%${searchQuery}%`;
        const query = `
            SELECT DISTINCT u.id, u.username, u.full_name, u.bio, u.preferred_mode, u.profile_picture_url
            FROM users u
            LEFT JOIN user_skills s ON u.id = s.user_id
            WHERE u.id != $1 AND (
                u.username ILIKE $2 OR 
                u.full_name ILIKE $2 OR 
                s.skill_name ILIKE $2 OR
                CAST(u.id AS TEXT) = $3
            )
        `;
        const result = await pool.query(query, [userId, q, searchQuery]);
        return result.rows;
    },

    // --- Extended Features: Direct Messages (DMs) ---
    sendDM: async (senderId, receiverId, content) => {
        const query = `
            INSERT INTO direct_messages (sender_id, receiver_id, content)
            VALUES ($1, $2, $3)
            RETURNING id, sender_id, receiver_id, content, created_at
        `;
        const result = await pool.query(query, [senderId, receiverId, content]);
        return result.rows[0];
    },

    getDMs: async (userId, otherUserId) => {
        const query = `
            SELECT dm.id, dm.sender_id, dm.receiver_id, dm.content, dm.created_at,
                   u_sender.username as sender_username, u_sender.profile_picture_url as sender_avatar,
                   u_receiver.username as receiver_username, u_receiver.profile_picture_url as receiver_avatar
            FROM direct_messages dm
            JOIN users u_sender ON u_sender.id = dm.sender_id
            JOIN users u_receiver ON u_receiver.id = dm.receiver_id
            WHERE (dm.sender_id = $1 AND dm.receiver_id = $2)
               OR (dm.sender_id = $2 AND dm.receiver_id = $1)
            ORDER BY dm.created_at ASC
        `;
        const result = await pool.query(query, [userId, otherUserId]);
        return result.rows;
    },

    getConversations: async (userId) => {
        const query = `
            SELECT DISTINCT ON (other_user.id) 
                other_user.id, 
                other_user.username, 
                other_user.full_name, 
                other_user.profile_picture_url,
                dm.content as last_message,
                dm.created_at as last_message_time
            FROM (
                SELECT sender_id as other_id, content, created_at FROM direct_messages WHERE receiver_id = $1
                UNION ALL
                SELECT receiver_id as other_id, content, created_at FROM direct_messages WHERE sender_id = $1
            ) dm
            JOIN users other_user ON other_user.id = dm.other_id
            ORDER BY other_user.id, dm.created_at DESC
        `;
        const result = await pool.query(query, [userId]);
        // Sort by last message time descending
        return result.rows.sort((a, b) => new Date(b.last_message_time) - new Date(a.last_message_time));
    },

    // --- Extended Features: Admin Dashboard ---
    getAllUsers: async () => {
        const query = 'SELECT id, username, email, full_name, bio, preferred_mode, profile_picture_url, is_admin, created_at FROM users ORDER BY id ASC';
        const result = await pool.query(query);
        return result.rows;
    },

    deleteUser: async (id) => {
        // Delete cascading references first (skills, schedules, group_members, messages, notes, direct_messages)
        await pool.query('DELETE FROM user_skills WHERE user_id = $1', [id]);
        await pool.query('DELETE FROM schedules WHERE user_id = $1', [id]);
        await pool.query('DELETE FROM group_members WHERE user_id = $1', [id]);
        await pool.query('DELETE FROM messages WHERE user_id = $1', [id]);
        await pool.query('DELETE FROM notes WHERE user_id = $1', [id]);
        await pool.query('DELETE FROM direct_messages WHERE sender_id = $1 OR receiver_id = $1', [id]);
        await pool.query('DELETE FROM reminders WHERE user_id = $1', [id]);
        
        const query = 'DELETE FROM users WHERE id = $1 RETURNING id';
        const result = await pool.query(query, [id]);
        return result.rows[0];
    },

    toggleAdmin: async (id) => {
        const query = `
            UPDATE users
            SET is_admin = NOT is_admin
            WHERE id = $1
            RETURNING id, username, is_admin
        `;
        const result = await pool.query(query, [id]);
        return result.rows[0];
    },

    getStats: async () => {
        const uCount = await pool.query('SELECT COUNT(*) FROM users');
        const gCount = await pool.query('SELECT COUNT(*) FROM study_groups');
        const mCount = await pool.query('SELECT COUNT(*) FROM messages');
        const dCount = await pool.query('SELECT COUNT(*) FROM direct_messages');
        const nCount = await pool.query('SELECT COUNT(*) FROM notes');
        const milestoneCount = await pool.query('SELECT COUNT(*) FROM milestones');
        
        return {
            users: parseInt(uCount.rows[0].count, 10),
            groups: parseInt(gCount.rows[0].count, 10),
            messages: parseInt(mCount.rows[0].count, 10),
            dms: parseInt(dCount.rows[0].count, 10),
            notes: parseInt(nCount.rows[0].count, 10),
            milestones: parseInt(milestoneCount.rows[0].count, 10)
        };
    },

    // --- Extended Features: Schedules ---
    addSchedule: async (userId, dayOfWeek, startTime, endTime) => {
        const query = `
            INSERT INTO schedules (user_id, day_of_week, start_time, end_time)
            VALUES ($1, $2, $3, $4)
            RETURNING id, day_of_week, start_time, end_time
        `;
        const result = await pool.query(query, [userId, dayOfWeek, startTime, endTime]);
        return result.rows[0];
    },

    getSchedules: async (userId) => {
        const query = 'SELECT id, day_of_week, start_time, end_time FROM schedules WHERE user_id = $1';
        const result = await pool.query(query, [userId]);
        return result.rows;
    },

    deleteSchedule: async (userId, scheduleId) => {
        const query = 'DELETE FROM schedules WHERE id = $1 AND user_id = $2';
        await pool.query(query, [scheduleId, userId]);
        return true;
    }
};

module.exports = User;
