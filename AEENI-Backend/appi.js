const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const db = require('./config/db');
const etudiantRoutes = require('./routes/etudiantRoutes');
const paiementRoutes = require('./routes/paiementRoutes');
const adminRoutes = require('./routes/statistiques');

const app = express();
const PORT = 3003;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static('../AEENI-frontend'));

app.use('/etudiant', etudiantRoutes);
app.use('/paiement', paiementRoutes);
app.use('/admin', adminRoutes);

app.listen(PORT, () => {
    console.log(`Serveur démarré sur http://localhost:${PORT}`);
});