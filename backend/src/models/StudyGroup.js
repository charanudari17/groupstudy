// Study Group Model
const pool = require('../db');

const StudyGroup = {
    create: async (groupData) => {
        const { name, description, subject, creator_id, max_members, mode, meeting_location } = groupData;
        const query = `
            INSERT INTO study_groups (name, description, subject, creator_id, max_members, mode, meeting_location)
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            RETURNING id, name, description, subject, max_members, mode, meeting_location, created_at
        `;
        const result = await pool.query(query, [name, description, subject, creator_id, max_members, mode, meeting_location]);
        return result.rows[0];
    },

    findById: async (id) => {
        const query = 'SELECT * FROM study_groups WHERE id = $1';
        const result = await pool.query(query, [id]);
        return result.rows[0];
    },

    getAll: async (filters = {}) => {
        let query = 'SELECT sg.*, COUNT(gm.id) as member_count FROM study_groups sg LEFT JOIN group_members gm ON sg.id = gm.group_id';
        const conditions = [];
        const params = [];

        if (filters.subject) {
            conditions.push(`sg.subject = $${params.length + 1}`);
            params.push(filters.subject);
        }

        if (filters.mode) {
            conditions.push(`sg.mode = $${params.length + 1}`);
            params.push(filters.mode);
        }

        if (conditions.length > 0) {
            query += ' WHERE ' + conditions.join(' AND ');
        }

        query += ' GROUP BY sg.id ORDER BY sg.created_at DESC';
        const result = await pool.query(query, params);
        return result.rows;
    },

    update: async (id, groupData) => {
        const { name, description, subject, mode, meeting_location, max_members } = groupData;
        const query = `
            UPDATE study_groups 
            SET name = $1, description = $2, subject = $3, mode = $4, meeting_location = $5, max_members = $6, updated_at = CURRENT_TIMESTAMP
            WHERE id = $7
            RETURNING id, name, description, subject, mode, meeting_location, max_members
        `;
        const result = await pool.query(query, [name, description, subject, mode, meeting_location, max_members, id]);
        return result.rows[0];
    },

    delete: async (id) => {
        const query = 'DELETE FROM study_groups WHERE id = $1';
        await pool.query(query, [id]);
    },

    addMember: async (groupId, userId, role = 'member') => {
        const query = `
            INSERT INTO group_members (group_id, user_id, role)
            VALUES ($1, $2, $3)
            RETURNING id, group_id, user_id, role, joined_at
        `;
        const result = await pool.query(query, [groupId, userId, role]);
        return result.rows[0];
    },

    removeMember: async (groupId, userId) => {
        const query = 'DELETE FROM group_members WHERE group_id = $1 AND user_id = $2';
        await pool.query(query, [groupId, userId]);
    },

    getMembers: async (groupId) => {
        const query = `
            SELECT u.id, u.username, u.full_name, u.profile_picture_url, gm.role, gm.joined_at
            FROM group_members gm
            JOIN users u ON gm.user_id = u.id
            WHERE gm.group_id = $1
        `;
        const result = await pool.query(query, [groupId]);
        return result.rows;
    },

    getUserGroups: async (userId) => {
        const query = `
            SELECT sg.* FROM study_groups sg
            JOIN group_members gm ON sg.id = gm.group_id
            WHERE gm.user_id = $1
            ORDER BY sg.created_at DESC
        `;
        const result = await pool.query(query, [userId]);
        return result.rows;
    }
};

module.exports = StudyGroup;
