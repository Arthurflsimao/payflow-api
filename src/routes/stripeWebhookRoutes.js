const express = require('express');
const router = express.Router();

const {
    handleStripeWebhook
} = require('../controllers/stripeWebhookController');

// Preserva o corpo original da requisição para validar a assinatura.
router.post(
    '/',
    express.raw({ type: 'application/json' }),
    handleStripeWebhook
);

module.exports = router;
