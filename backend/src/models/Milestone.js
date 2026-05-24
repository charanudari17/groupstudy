// Milestone Model
const pool = require('../db');

const Milestone = {
    create: async (milestoneData) => {
        const { group_id, title, description, target_date } = milestoneData;
        const query = `
            INSERT INTO milestones (group_id, title, description, target_date)
            VALUES ($1, $2, $3, $4)
            RETURNING id, group_id, title, description, target_date, is_completed, created_at
        `;
        const result = await pool.query(query, [group_id, title, description, target_date]);
        return result.rows[0];
    },

    getGroupMilestones: async (groupId) => {
        const query = `
            SELECT id, title, description, target_date, is_completed, created_at
            FROM milestones
            WHERE group_id = $1
            ORDER BY target_date ASC, created_at ASC
        `;
        const result = await pool.query(query, [groupId]);
        return result.rows;
    },

    toggle: async (id) => {
        const query = `
            UPDATE milestones
            SET is_completed = NOT is_completed
            WHERE id = $1
            RETURNING id, title, description, target_date, is_completed
        `;
        const result = await pool.query(query, [id]);
        return result.rows[0];
    },

    delete: async (id) => {
        const query = 'DELETE FROM milestones WHERE id = $1';
        await pool.query(query, [id]);
    }
};

module.exports = Milestone;
