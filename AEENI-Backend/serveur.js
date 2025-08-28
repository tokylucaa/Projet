const express = require('express');
const mysql = require('mysql2');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const axios = require('axios');
const fs = require('fs');
const PDFDocument = require('pdfkit');
const nodemailer = require('nodemailer');
require('dotenv').config();





const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));


const db = mysql.createConnection({
    host: process.env.DB_HOST,
    use: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME

});

db.connect(err => {
    if (err) console.error("Erreur BD:", err);
    else console.log("Connexion BD OK");
});

const sendMail = (to, subject, text) => {
    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.MAIL_USER,
            pass: process.env.MAIL_PASS
        }
    });
    transporter.sendMail({
        from: process.env.MAIL_USER,
        to,
        subject,
        text
    });

};


app.post('/inscription', (req, res) => {
    const { nom, prenom, email, telephone, motivation } = req.body;
    db.query('INSERT INTO etudiant(nom,prenom,email,telephone,motivation) VALUES(?,?,?,?,?)', [nom, prenom, email, telephone, motivation], (err, result) => {
        if (err) return res.status(500).json({ error: 'Erreur inscription' });
        res.json({
            id: result.ins
        });
    });
});


app.post('/paiement', async(req, res) => {
    const { idetu, numero_transaction, montant, operateur } = req.body;
    let statut = 'EN_ATTENTE';


    try {
        if (operateur === "Mvola") {
            const r = await axios.post(process.env.MVOLA_API_URL, {
                amount: montant,
                currency: "Ar",
                description: "Paiement AEENI",
                payer: numero_transaction,
                receiver: process.env.MVOLA_RECEIVER,
                callbackUrl: process.env.MVOLA_CALLBACK_URL
            }, {
                headers: {
                    Authorization: process.env.MVOLA_API_TOKEN,
                    'X-USER': process.env.MVOLA_API_USER,
                    'Content-Type': 'application/json'

                }
            });
            if (r.data.status === "SUCCESS") statut = "CONFIRME";

        } else if (operateur === "Airtel") {
            const r = await axios.post(process.env.AIRTEL_API_URL, {
                amount: montant,
                payer: numero_transaction,
                receiver: process.env.AIRTEL_RECEIVER
            }, {
                headers: { Authorization: process.env.AIRTEL_API_TOKEN }
            });
            if (r.data.status === "success") statut = "CONFIRME";

        } else if (operateur === "Orange") {
            const r = await axios.post(process.env.ORANGE_API_URL, {
                amount: montant,
                sender: numero_transaction,
                receiver: process.env.ORANGE_RECEIVER
            }, {
                headers: { Authorization: process.env.ORANGE_API_TOKEN }
            });
            if (r.data.status === "OK") statut = "CONFIRME";
        }


        db.query("INSERT INTO paiement(idetu,numero_transaction,montant,operateur,statut) VALUES(?,?,?,?,?)", [idetu, numero_transaction, montant, operateur, statut], (err, result) => {
            if (err) return res.status(500).json({ error: "Erreur BD paiement" });
            if (statut === 'CONFIRME') {
                db.query('SELECT*FROM etudiant WHERE id=?', [idetu], (err2, rows) => {
                    if (!err2) {
                        const e = rows[0];
                        generatePDF(e.nom, e.prenom, e.email, numero_transaction);
                        sendMail(e.email, 'Confirmation AEENI', 'Votre paiement est confirmé');
                    }
                });
            }
            res.json({ message: statut === 'CONFIRME' ? "Paiement confirmé" : "Paiement en attente", id: result.insertId });
        });
    } catch (error) {
        console.error("Erreur API:", error.response.data || error.message);
        res.status(500).json({ error: "ErreurA API paiement" });
    }
});



function generatePDF(nom, prenom, email, ref) {
    const doc = new PDFDocument();
    const filename = `public/pdf/fiche-${nom}-${Date.now()}.pdf`;
    doc.pipe(fs.createWriteStream(filename));
    doc.fontSize(18).text('Fiche d\'inscription AEENI', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Nom: $ { nom }`);
    doc.text(`Prenom: $ { prenom } `);
    doc.text(`Email: $ { email }`);
    doc.text(`Reference de paiement: $ { ref }`);
    doc.end();

}


app.post('/mvola-callback', express.json(), (req, res) => {
    const ref = req.body.financialTransactionId || req.body.reference;
    db.query("UPDATE paiement SET statut='CONFIRME'WHERE numero_transaction=?", [ref]);
    res.send("Callback reçu");
});


app.get('/etudiant', (req, res) => {
    db.query('SELECT e.nom, e.prenom, p.montant, p.operateur, p.statut FROM etudiant e JOIN paiement p ON e.idetu = p.idetu', (err, rows) => {
        if (err) return res.status(500).json({ error: 'Erreur BDD' });
        res.json(rows);
    });
});

console.log('Utilisateur Mysql:', process.env.DB_USER);

app.listen(3000, () => console.log('Serveur actif sur http://localhost:3000'));