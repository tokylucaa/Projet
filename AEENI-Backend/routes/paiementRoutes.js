const express = require('express');
const router = express.Router();
const controller = require('../controllers/paiementController');

router.post('/', controller.ajouterPaiement);
router.get('/reste', controller.getRestePaiement);
router.put('/confirmer', controller.confirmerPaiement);
router.get('/admin/paiement', controller.getPaiementsAvecEtudiant);

module.exports = router;