const express = require('express');
const router = express.Router();
const tarifController = require('./tarifController');

router.get('/', tarifController.getAllTarif);
router.get('/cari', tarifController.searchTarifByJenis);
router.get('/:id', tarifController.getTarifById);
router.post('/', tarifController.createTarif);
router.put('/:id', tarifController.updateTarif);
router.delete('/:id', tarifController.deleteTarif);

module.exports = router;