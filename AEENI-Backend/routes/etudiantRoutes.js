const express = require('express');
const router = express.Router();
const controller = require('../controllers/etudiantController');

router.post('/', controller.ajouterEtudiant);
router.get('/by-matricule/:matricule', controller.getByMatricule);

module.exports = router;