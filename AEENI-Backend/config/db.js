const mysql = require('mysql2');

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'eni'
});

db.connect(err => {
    if (err) throw err;
    console.log('Connexion MySQL réussie.');
});

module.exports = db;