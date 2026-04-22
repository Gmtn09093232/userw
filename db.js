const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false
    }
});

/* =======================
   USERS
======================= */
async function getUser(username) {
    const res = await pool.query(
        "SELECT * FROM users WHERE username = $1",
        [username]
    );
    return res.rows[0];
}

async function createUser(username) {
    await pool.query(
        "INSERT INTO users (username, balance) VALUES ($1, 10) ON CONFLICT (username) DO NOTHING",
        [username]
    );
}

async function updateBalance(username, amount) {
    await pool.query(
        "UPDATE users SET balance = balance + $1 WHERE username = $2",
        [amount, username]
    );
}

/* =======================
   CARDS
======================= */
async function saveCard(username, card) {
    await pool.query(
        "INSERT INTO cards (username, card) VALUES ($1, $2)",
        [username, JSON.stringify(card)]
    );
}

/* =======================
   GAME HISTORY
======================= */
async function saveGameHistory(data) {
    await pool.query(
        `INSERT INTO game_history 
        (winner, reward, players, created_at)
        VALUES ($1, $2, $3, NOW())`,
        [data.winner, data.reward, data.players]
    );
}

module.exports = {
    pool,
    getUser,
    createUser,
    updateBalance,
    saveCard,
    saveGameHistory
};

pool.query("SELECT NOW()")
    .then(res => console.log("✅ DB Connected:", res.rows[0]))
    .catch(err => console.error("❌ DB ERROR:", err.message));