const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');
require('dotenv').config();
const setupSocket = require('./socket');

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

/* =======================
   MIDDLEWARE
======================= */
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* =======================
   FRONTEND
======================= */
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

/* =======================
   SOCKET SETUP
======================= */
setupSocket(io);

/* =======================
   START SERVER
======================= */
const PORT = process.env.PORT || 5432;

server.listen(PORT, () => {
    console.log(`✅ Bingo Server running on http://localhost:${PORT}`);
});