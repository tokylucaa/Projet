const express = require('express');
const router = express.Router();
const controller = require('../controllers/statistiquesController');

router.get('/etudiants', controller.listeEtudiants);
router.get('/paiements', controller.listePaiements);

module.exports = router;