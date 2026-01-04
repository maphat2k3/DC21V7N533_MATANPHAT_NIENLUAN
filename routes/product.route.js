/**
 * Định tuyến các API sản phẩm
 */

const express = require('express');
const router = express.Router();

const productController = require('../controllers/product.controller');

router
    .route('/')
    .get(productController.findAll)
    .post(productController.create);

router
    .route('/:id')
    .get(productController.findOne)
    .put(productController.update)
    .delete(productController.delete);

module.exports = router;
