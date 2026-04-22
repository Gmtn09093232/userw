require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
});

pool.query("SELECT NOW()")
    .then(res => console.log("CONNECTED:", res.rows[0]))
    .catch(err => console.error("FAILED:", err.message));