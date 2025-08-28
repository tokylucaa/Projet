// --- Dépendances ---
const express = require('express');
const fs = require('fs');
const path = require('path');
const bodyParser = require('body-parser');
const PDFDocument = require('pdfkit');
const nodemailer = require('nodemailer');

const app = express();
const PORT = 3000;

app.use(bodyParser.json());
app.use(express.static(__dirname));

const inscriptionsFile = path.join(__dirname, 'inscriptions.json');

// --- Page d'accueil ---
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'app.html'));
});

// --- Route d'inscription ---
app.post('/inscription', (req, res) => {
    const {
        nom,
        prenom,
        dateNaissance,
        serieBacc,
        dateBacc,
        email,
        numero,
        operateur,
        montant
    } = req.body;

    const timestamp = new Date().toISOString().replace(/[^0-9]/g, '');
    const pdfName = `recu_${nom.replace(/\s/g, '_')}_${timestamp}.pdf`;
    const pdfPath = path.join(__dirname, pdfName);

    const inscription = {
        nom,
        prenom,
        dateNaissance,
        serieBacc,
        dateBacc,
        email,
        numero,
        operateur,
        montant,
        dateInscription: new Date().toISOString(),
        pdf: pdfName
    };

    let inscriptions = [];
    if (fs.existsSync(inscriptionsFile)) {
        inscriptions = JSON.parse(fs.readFileSync(inscriptionsFile));
    }
    inscriptions.push(inscription);
    fs.writeFileSync(inscriptionsFile, JSON.stringify(inscriptions, null, 2));

    const doc = new PDFDocument();
    doc.pipe(fs.createWriteStream(pdfPath));
    doc.fontSize(16).text("REÇU D'INSCRIPTION - AEENI", { align: 'center' }).moveDown();
    doc.fontSize(12);
    doc.text(`Nom: ${nom}`);
    doc.text(`Prénom: ${prenom}`);
    doc.text(`Date de naissance: ${dateNaissance}`);
    doc.text(`Série Bacc: ${serieBacc}`);
    doc.text(`Date Bacc: ${dateBacc}`);
    doc.text(`Email: ${email}`);
    doc.text(`Téléphone: ${numero}`);
    doc.text(`Opérateur: ${operateur}`);
    doc.text(`Montant payé: ${montant} Ar`);
    doc.text(`Date: ${new Date().toLocaleString()}`);
    doc.end();

    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: 'votre.email@gmail.com',
            pass: 'mot_de_passe_ou_app_password'
        }
    });
    const mailOptions = {
        from: 'AEENI <votre.email@gmail.com>',
        to: email,
        subject: 'Confirmation d\'inscription - AEENI',
        text: `Bonjour ${prenom},\n\nVotre inscription est bien enregistrée.\nMontant: ${montant} Ar\nOpérateur: ${operateur}`,
        attachments: [{ filename: pdfName, path: pdfPath }]
    };
    transporter.sendMail(mailOptions, (err, info) => {
        if (err) console.error('Erreur email:', err);
        else console.log('Email envoyé:', info.response);
    });

    res.json({ message: "Inscription réussie avec reçu PDF.", pdf: pdfName });
});

// --- Admin : Visualiser les inscriptions ---
app.get('/admin', (req, res) => {
    if (!fs.existsSync(inscriptionsFile)) return res.send('<h2>Aucune inscription enregistrée.</h2>');
    const inscriptions = JSON.parse(fs.readFileSync(inscriptionsFile));

    let html = `
    <html><head><meta charset="UTF-8">
    <title>Admin Inscriptions AEENI</title>
    <style>
      body { font-family: Arial; background: #f8f8f8; padding: 20px; }
      table { border-collapse: collapse; width: 100%; background: white; }
      th, td { border: 1px solid #ccc; padding: 8px; text-align: left; }
      th { background: #9C0A26; color: white; cursor: pointer; }
      tr:nth-child(even) { background: #f2f2f2; }
      input, select { padding: 5px; margin: 10px 0; }
      button.btn { background: #9C0A26; color: white; border: none; padding: 5px 10px; border-radius: 4px; cursor: pointer; }
      .btn-action { margin-right: 5px; }
    </style></head><body>
    <h1>Admin - Inscriptions AEENI</h1>
    <a href="/" class="btn">⬅️ Retour</a>
    <a href="/exportcsv" class="btn-export" target="_blank">📥 Exporter CSV</a><br>
    <br><br>
    <label>Filtrer: <input type="text" id="filterInput" placeholder="Recherche..."></label>
    

    <table id="table">
      <thead><tr>
        <th onclick="sortTable(0)">Nom</th>
        <th onclick="sortTable(1)">Prénom</th>
        <th>DateNaissance</th>
        <th>serieBacc</th>
        <th>DateBacc</th>
        <th>Email</th>
        <th>Numéro</th>
        <th>Opérateur</th>
        <th>Montant</th>
        <th>Date</th>
        <th>Reçu</th>
        <th>Actions</th>
      </tr></thead>
      <tbody>
    `;
    inscriptions.forEach((ins, index) => {
        html += `
        <tr>
          <td>${ins.nom}</td>
          <td>${ins.prenom}</td>
          <td>${ins.dateNaissance}</td>
          <td>${ins.serieBacc}</td>
          <td>${ins.dateBacc}</td>
          <td>${ins.email}</td>
          <td>${ins.numero}</td>
          <td>${ins.operateur}</td>
          <td>${ins.montant}</td>
          <td>${new Date(ins.dateInscription).toLocaleString()}</td>
          <td><a href="/${ins.pdf}" target="_blank">PDF</a></td>
          <td>
            <button class="btn btn-action" onclick="modifier(${index})">✏️</button>
            <button class="btn btn-action" onclick="supprimer(${index})">🗑️</button>
          </td>
        </tr>
        `;
    });
    html += `</tbody></table>
    <script>
      const rows = document.querySelectorAll('#table tbody tr');
      document.getElementById('filterInput').addEventListener('input', function() {
        const val = this.value.toLowerCase();
        rows.forEach(row => {
          row.style.display = [...row.children].some(td => td.textContent.toLowerCase().includes(val)) ? '' : 'none';
        });
      });
      function sortTable(col) {
        const tb = document.querySelector('#table tbody');
        const sorted = Array.from(tb.rows).sort((a, b) => a.cells[col].textContent.localeCompare(b.cells[col].textContent));
        tb.append(...sorted);
      }
      

  
      function supprimer(index) {
        if (confirm("Confirmer la suppression ?")) {
          fetch('/supprimer', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ index })
          }).then(res => res.json()).then(res => location.reload());
        }
      }
      function modifier(index) {
        const nom = prompt("Nouveau nom ?");
        const prenom = prompt("Nouveau prénom ?");
        if (nom && prenom) {
          fetch('/modifier', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ index, data: { nom, prenom } })
          }).then(res => res.json()).then(res => location.reload());
        }
      }
    </script>
    </body></html>
    `;
    res.send(html);
});

// --- Export CSV ---
app.get('/exportcsv', (req, res) => {
    if (!fs.existsSync(inscriptionsFile)) return res.status(404).send("Aucune donnée");
    const inscriptions = JSON.parse(fs.readFileSync(inscriptionsFile));
    const csvHeader = "Nom;Prénom;Date Naissance;Série Bacc;Date Bacc;Email;Téléphone;Opérateur;Montant;Date Inscription\n";
    const csvBody = inscriptions.map(ins =>
        `${ins.nom};${ins.prenom};${ins.dateNaissance};${ins.serieBacc};${ins.dateBacc};${ins.email};${ins.numero};${ins.operateur};${ins.montant};${new Date(ins.dateInscription).toLocaleString()}`
    ).join("\n");
    res.setHeader("Content-disposition", "attachment; filename=inscriptions.csv");
    res.set("Content-Type", "text/csv");
    res.status(200).send(csvHeader + csvBody);
});

// --- Supprimer inscription ---
app.post('/supprimer', (req, res) => {
    const { index } = req.body;
    if (!fs.existsSync(inscriptionsFile)) return res.status(400).json({ message: 'Fichier introuvable' });
    let data = JSON.parse(fs.readFileSync(inscriptionsFile));
    if (index >= 0 && index < data.length) {
        data.splice(index, 1);
        fs.writeFileSync(inscriptionsFile, JSON.stringify(data, null, 2));
        res.json({ message: 'Inscription supprimée.' });
    } else {
        res.status(400).json({ message: 'Index invalide' });
    }
});

// --- Modifier inscription ---
app.post('/modifier', (req, res) => {
    const { index, data: modif } = req.body;
    if (!fs.existsSync(inscriptionsFile)) return res.status(400).json({ message: 'Fichier introuvable' });
    let data = JSON.parse(fs.readFileSync(inscriptionsFile));
    if (index >= 0 && index < data.length) {
        data[index].nom = modif.nom;
        data[index].prenom = modif.prenom;
        fs.writeFileSync(inscriptionsFile, JSON.stringify(data, null, 2));
        res.json({ message: 'Inscription modifiée.' });
    } else {
        res.status(400).json({ message: 'Index invalide' });
    }
});

app.listen(PORT, () => {
    console.log(`✅ Serveur AEENI démarré : http://localhost:${PORT}`);
});