const db = require('../config/db');

exports.listeEtudiants = (req, res) => {
    db.query('SELECT * FROM etudiant', (err, rows) => {
        if (err) return res.status(500).send(err);
        res.send(rows);
    });
};

exports.listePaiements = (req, res) => {
    db.query('SELECT p.*, e.nom, e.prenom FROM paiement p JOIN etudiant e ON p.idetu = e.idetu', (err, rows) => {
        if (err) return res.status(500).send(err);
        res.send(rows);
    });
};