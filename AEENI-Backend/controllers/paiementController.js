const db = require('../config/db');

exports.ajouterPaiement = (req, res) => {
    // On recupere les données envoyées dans le body de la requete
    const { idetu, numero_transaction, operateur, montant, reference } = req.body;
    //Requete sql pour inserer un nouveau paiement
    const sql = 'INSERT INTO paiement (idetu, numero_transaction, operateur, montant, reference, statut) VALUES (?, ?, ?, ?, ?, ?)';
    db.query(sql, [idetu, numero_transaction, operateur, montant, reference, 'En attente'], (err, result) => {
        if (err) {
            //si erreur MySQL on l'affiche dans la console
            console.error("Erreur MySQL :", err);
            return res.status(500).send(err);
        }
        //si insertion reussi
        res.send({ message: 'Paiement enregistré' });
    });
};


//verification si une reference existe
exports.getRestePaiement = (req, res) => {
    const ref = req.query.reference; //on recupere la reference depuis l'url
    //Requete sql pour verifier si reference existe
    db.query('SELECT * FROM paiement WHERE reference = ?', [ref], (err, rows) => {
        if (err) return res.status(500).send(err);
        if (rows.length === 0) return res.status(404).send({ message: 'Référence non trouvée' });
        const idetu = rows[0].idetu;
        //requete sql pour calculer la somme des paiement d'un etudiant
        db.query('SELECT e.*, SUM(p.montant) as total FROM etudiant e JOIN paiement p ON e.idetu = p.idetu WHERE e.idetu = ? GROUP BY e.idetu', [idetu], (err2, rows2) => {
            if (err2) return res.status(500).send(err2);
            res.send(rows2[0]);
        });
    });
};
exports.confirmerPaiement = (req, res) => {
    const id = req.query.id;
    const sql = 'UPDATE paiement SET statut = "confirme" WHERE id_paiement=?';
    db.query(sql, [id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Paiement confirme' });
    });
};

exports.getPaiementsAvecEtudiant = (req, res) => {
    const sql = `
      SELECT 
        p.id_paiement, p.idetu, p.numero_transaction, p.operateur,
        p.montant, p.reference, p.statut, p.date_paiement,
        e.nom, e.prenom
      FROM paiement p
      JOIN etudiant e ON p.idetu = e.idetu
      ORDER BY p.date_paiement DESC
    `;

    db.query(sql, (err, result) => {
        if (err) {
            console.error('Erreur get paiements:', err);
            return res.status(500).json({ error: 'Erreur serveur' });
        }
        res.json(result);
    });
};