const db = require('../config/db');

exports.ajouterEtudiant = (req, res) => {
    const { nom, prenom, date_naissance, serie_bacc, date_bacc, email, matricule_bacc, centre_formation, adresse, telephone } = req.body;
    const sql = 'INSERT INTO etudiant (nom, prenom, date_naissance, serie_bacc, date_bacc, email, matricule_bacc, centre_formation, adresse, telephone) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)';
    db.query(sql, [nom, prenom, date_naissance, serie_bacc, date_bacc, email, matricule_bacc, centre_formation, adresse, telephone], (err, result) => {
        if (err) {
            console.error("Erreur MySQL:", err);
            return res.status(500).send(err);
        }
        res.send({ idetu: result.insertId });
    });
};

exports.getByMatricule = (req, res) => {
    const matricule = req.params.matricule;

    const sql = `
      SELECT e.idetu, e.nom, e.prenom, SUM(p.montant) as total_paye
      FROM etudiant e
      LEFT JOIN paiement p ON e.idetu = p.idetu
      WHERE e.matricule_bacc = ?
      GROUP BY e.idetu
    `;

    db.query(sql, [matricule], (err, result) => {
        if (err) return res.status(500).send(err);
        if (result.length === 0) return res.status(404).send({ message: "Matricule introuvable" });
        res.json(result[0]);
    });
};