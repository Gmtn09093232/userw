const db = require('./db');

function ensureUser(username) {
    return db.createUser(username);
}

function getBalance(username) {
    const user = ensureUser(username);
    return user.balance;
}

function addBalance(username, amount) {
    const user = ensureUser(username);
    user.balance += amount;
    db.updateUser(username, user);
    return user.balance;
}

function deductBalance(username, amount) {
    const user = ensureUser(username);

    if (user.balance < amount) return false;

    user.balance -= amount;
    db.updateUser(username, user);
    return true;
}

module.exports = {
    ensureUser,
    getBalance,
    addBalance,
    deductBalance
};