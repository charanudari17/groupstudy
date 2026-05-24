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

module.exports = pool;
