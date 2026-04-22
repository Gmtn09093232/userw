const game = require('./game');

function setupSocket(io) {

    io.on("connection", (socket) => {

        socket.on("auth", ({ username }) => {
            socket.username = username;
        });

        /* JOIN LOBBY */
        socket.on("joinLobby", ({ name }) => {

            const res = game.join(socket.id, socket.username, name);

            if (res.error)
                return socket.emit("error", res.error);

            socket.emit("lobbyInfo", res);
        });

        /* START GAME (auto) */
        socket.on("startRequest", () => {
            game.startGame(io);
        });

        /* MARK */
        socket.on("mark", (data) => {
            game.mark(socket.id, data.cellIndex, data.number, io);
        });

        socket.on("disconnect", () => {
            delete game.game.players[socket.id];
        });
    });
}

module.exports = setupSocket;