// User Model
const pool = require('../db');

const User = {
    create: async (userData) => {
        const { username, email, password, full_name, preferred_mode } = userData;
        const query = `
            INSERT INTO users (username, email, password, full_name, preferred_mode)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING id, username, email, full_name, created_at
        `;
        const result = await pool.query(query, [username, email, password, full_name, preferred_mode]);
        return result.rows[0];
    },

    findByEmail: async (email) => {
        const query = 'SELECT * FROM users WHERE email = $1';
        const result = await pool.query(query, [email]);
        return result.rows[0];
    },

    findById: async (id) => {
        const query = 'SELECT id, username, email, full_name, bio, preferred_mode, created_at FROM users WHERE id = $1';
        const result = await pool.query(query, [id]);
        return result.rows[0];
    },

    update: async (id, userData) => {
        const { full_name, bio, preferred_mode } = userData;
        const query = `
            UPDATE users 
            SET full_name = $1, bio = $2, preferred_mode = $3, updated_at = CURRENT_TIMESTAMP
            WHERE id = $4
            RETURNING id, username, email, full_name, bio, preferred_mode
        `;
        const result = await pool.query(query, [full_name, bio, preferred_mode, id]);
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
    }
};

module.exports = User;
