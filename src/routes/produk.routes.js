const express = require('express');
const router = express.Router();

const produkController = require('../controllers/produk.controller');

router.get('/search', produkController.searchProduk)
router.get('/', produkController.getAllProduk)
router.post('/', produkController.createProduk)
router.put('/:id', produkController.updateProduk)
router.delete('/:id', produkController.deleteProduk);

module.exports = router;