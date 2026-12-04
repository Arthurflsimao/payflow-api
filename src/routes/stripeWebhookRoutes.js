const express = require('express');
const router = express.Router();

const {
    handleStripeWebhook
} = require('../controllers/stripeWebhookController');

/**
 * @swagger
 * /api/webhooks/stripe:
 *   post:
 *     summary: Receber notificações do Stripe
 *     description: >
 *       Recebe eventos enviados pelo Stripe e atualiza o status
 *       dos pagamentos cadastrados na PayFlow.
 *       A assinatura do webhook é validada pelo servidor.
 *     tags:
 *       - Webhooks
 *     parameters:
 *       - in: header
 *         name: stripe-signature
 *         required: true
 *         schema:
 *           type: string
 *         description: Assinatura utilizada para validar a origem do evento.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             description: Evento enviado pelo Stripe.
 *     responses:
 *       200:
 *         description: Evento recebido e processado.
 *       400:
 *         description: Assinatura inválida ou sessão incompatível.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Erro interno ao processar o evento.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */

// Preserva o corpo original para validar a assinatura.
router.post(
    '/',
    express.raw({ type: 'application/json' }),
    handleStripeWebhook
);

module.exports = router;
