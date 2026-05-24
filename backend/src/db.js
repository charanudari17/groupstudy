const { Pool } = require('pg');
require('dotenv').config();

const connectionString = process.env.DATABASE_URL;

const pool = new Pool({
    connectionString,
    // Fallback if connectionString is not provided
    host: !connectionString ? (process.env.DB_HOST || 'localhost') : undefined,
    port: !connectionString ? (process.env.DB_PORT || 5432) : undefined,
    database: !connectionString ? (process.env.DB_NAME || 'study_group_finder') : undefined,
    user: !connectionString ? (process.env.DB_USER || 'postgres') : undefined,
    password: !connectionString ? (process.env.DB_PASSWORD || '') : undefined,
    // Enable SSL for Neon DB (rejectUnauthorized: false allows self-signed/cloud certificates)
    ssl: connectionString ? { rejectUnauthorized: false } : false
});

pool.on('error', (err) => {
    console.error('Unexpected error on idle client', err);
});

const initDb = async () => {
    try {
        console.log('Running automatic database migrations...');
        // Alter users table to add profile_picture_url and is_admin
        await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS profile_picture_url TEXT;');
        await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS is_admin BOOLEAN DEFAULT FALSE;');
        
        // Create direct_messages table
        await pool.query(`
            CREATE TABLE IF NOT EXISTS direct_messages (
                id SERIAL PRIMARY KEY,
                sender_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
                receiver_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
                content TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);
        console.log('Database migrations completed successfully.');
    } catch (err) {
        console.error('Database migration error:', err);
    }
};

initDb();

module.exports = pool;
