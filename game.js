const wallet = require('./wallet');
const db = require('./db');
const GAME_COST = 10;
const WIN_REWARD = 50;

let game = {
    state: "LOBBY",
    players: {},
    numbers: [],
    countdown: 30,
    interval: null
};

/* =======================
   JOIN LOBBY
======================= */
async function join(socketId, username, name) {

    await db.createUser(username);

    const user = await db.getUser(username);

    const card = generateBingoCard();

    game.players[socketId] = {
        socketId,
        username,
        name,
        card,
        marked: Array.from({ length: 5 }, () => Array(5).fill(false))
    };

    await db.saveCard(username, card); // 🔥 SAVE TO NEON

    return {
        balance: user.balance,
        card
    };
}
/* =======================
   START GAME
======================= */
function startGame(io) {

    game.state = "RUNNING";
    game.numbers = [];

    let count = 30;

    const countdown = setInterval(() => {
        io.emit("countdown", count);
        count--;

        if (count < 0) {
            clearInterval(countdown);
            runGame(io);
        }
    }, 1000);
}

/* =======================
   RUN GAME NUMBERS
======================= */
function runGame(io) {

    game.interval = setInterval(() => {

        if (game.state !== "RUNNING") return;

        const num = Math.floor(Math.random() * 75) + 1;

        game.numbers.push(num);

        io.emit("newNumber", num);

    }, 4000);
}

/* =======================
   MARK NUMBER
======================= */

function mark(socketId, row, col, number, io) {

    const player = game.players[socketId];
    if (!player) return;

    const value = player.card[row][col];

    if (value === "FREE") return;

    if (value !== number) return;

    player.marked[row][col] = true;

    io.to(socketId).emit("markConfirmed", { row, col });

    if (checkWin(player.marked)) {
        win(socketId, io);
    }
}
/* =======================
   WIN CHECK (ALL RULES)
======================= */
function checkWin(m) {

    // ROWS
    for (let r = 0; r < 5; r++) {
        if (m[r].every(v => v)) return true;
    }

    // COLUMNS
    for (let c = 0; c < 5; c++) {
        let win = true;
        for (let r = 0; r < 5; r++) {
            if (!m[r][c]) win = false;
        }
        if (win) return true;
    }

    // DIAGONALS
    const d1 = [0,1,2,3,4].every(i => m[i][i]);
    const d2 = [0,1,2,3,4].every(i => m[i][4 - i]);

    if (d1 || d2) return true;

    // 4 CORNERS
    if (m[0][0] && m[0][4] && m[4][0] && m[4][4]) return true;

    return false;
}

/* =======================
   WINNER
======================= */
function declareWinner(socketId, io) {

    const player = game.players[socketId];
    if (!player) return;

    const user = wallet.ensureUser(player.username);
    user.balance += WIN_REWARD;

    game.state = "FINISHED";

    io.emit("gameWinner", {
        winner: player.name,
        reward: WIN_REWARD
    });

    clearInterval(game.interval);

    setTimeout(() => reset(io), 5000);
}

async function win(socketId, io) {

    const player = game.players[socketId];
    if (!player) return;

    await db.updateBalance(player.username, 50);

    await db.saveGameHistory({
        winner: player.username,
        reward: 50,
        players: Object.keys(game.players).length
    });

    io.emit("gameWinner", {
        name: player.name,
        reward: 50
    });

    reset(io);
}
/* =======================
   RESET TO LOBBY
======================= */
function reset(io) {

    game.state = "LOBBY";
    game.players = {};
    game.numbers = [];
    game.countdown = 30;

    io.emit("switchPage", "lobby");
}

function generateBingoCard() {

    function uniqueRandom(min, max, count) {
        const arr = [];
        while (arr.length < count) {
            const num = Math.floor(Math.random() * (max - min + 1)) + min;
            if (!arr.includes(num)) arr.push(num);
        }
        return arr;
    }

    const B = uniqueRandom(1, 15, 5);
    const I = uniqueRandom(16, 30, 5);
    const N = uniqueRandom(31, 45, 5);
    const G = uniqueRandom(46, 60, 5);
    const O = uniqueRandom(61, 75, 5);

    const card = [];

    for (let i = 0; i < 5; i++) {
        card.push([
            B[i],
            I[i],
            N[i],
            G[i],
            O[i]
        ]);
    }

    // FREE SPACE (center)
    card[2][2] = "FREE";

    return card;
}

/* =======================
   EXPORT
======================= */
module.exports = {
    game,
    join,
    startGame,
    runGame,
    mark
};