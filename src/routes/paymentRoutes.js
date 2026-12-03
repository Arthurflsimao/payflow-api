const express = require('express');

const router = express.Router();

const {
    createPayment,
    getPayments,
    getPaymentById
} = require('../controllers/paymentController');

// Criar pagamento
router.post('/', createPayment);

// Listar pagamentos
router.get('/', getPayments);

// Buscar pagamento por ID
router.get('/:id', getPaymentById);

module.exports = router;