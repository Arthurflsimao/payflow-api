const express = require('express');

const router = express.Router();

const {
    createPayment,
    getPayments,
    getPaymentById,
    cancelPayment
} = require('../controllers/paymentController');

/**
 * @swagger
 * /api/payments:
 *   post:
 *     summary: Criar um pagamento
 *     description: Valida os dados e registra um novo pagamento com status inicial PENDING, criando uma sessão de checkout no Stripe.
 *     tags: [Payments]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PaymentInput'
 *           example:
 *             amount: 150.50
 *             currency: BRL
 *             method: PIX
 *             description: Pagamento de teste
 *             external_reference: PEDIDO-001
 *     responses:
 *       201:
 *         description: Pagamento criado com sucesso.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PaymentResponse'
 *             example:
 *               status: success
 *               message: Pagamento criado com sucesso.
 *               data:
 *                 id: dd1aa431-f7d1-4fab-8c72-d8f61b07cd11
 *                 gateway_payment_id: cs_test_exemplo123
 *                 checkout_url: https://checkout.stripe.com/c/pay/cs_test_exemplo123
 *                 amount: '150.50'
 *                 currency: BRL
 *                 method: PIX
 *                 status: PENDING
 *                 description: Pagamento de teste
 *                 external_reference: PEDIDO-001
 *                 gateway_response: null
 *                 createdAt: '2026-12-03T23:44:02.000Z'
 *                 updatedAt: '2026-12-03T23:44:02.000Z'
 *       400:
 *         description: Dados de pagamento inválidos.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               status: error
 *               message: Dados de pagamento inválidos.
 *               details:
 *                 - O valor deve ser um número positivo com até duas casas decimais.
 *       409:
 *         description: Já existe um pagamento com essa referência externa.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               status: error
 *               message: Já existe um pagamento com essa referência externa.
 *       502:
 *         description: Falha na comunicação com o gateway de pagamento.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               status: error
 *               message: Não foi possível iniciar o pagamento no Stripe.
 *       500:
 *         description: Erro interno ao criar pagamento.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               status: error
 *               message: Erro interno ao criar pagamento.
 */
router.post('/', createPayment);

/**
 * @swagger
 * /api/payments:
 *   get:
 *     summary: Listar pagamentos
 *     description: Retorna todos os pagamentos cadastrados, ordenados do mais recente para o mais antigo.
 *     tags: [Payments]
 *     responses:
 *       200:
 *         description: Lista de pagamentos retornada com sucesso.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PaymentListResponse'
 *             example:
 *               status: success
 *               results: 1
 *               data:
 *                 - id: dd1aa431-f7d1-4fab-8c72-d8f61b07cd11
 *                   gateway_payment_id: cs_test_exemplo123
 *                   checkout_url: https://checkout.stripe.com/c/pay/cs_test_exemplo123
 *                   amount: '150.50'
 *                   currency: BRL
 *                   method: PIX
 *                   status: PENDING
 *                   description: Pagamento de teste
 *                   external_reference: PEDIDO-001
 *                   gateway_response: null
 *                   createdAt: '2026-12-03T23:44:02.000Z'
 *                   updatedAt: '2026-12-03T23:44:02.000Z'
 *       500:
 *         description: Erro interno ao consultar pagamentos.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               status: error
 *               message: Erro interno ao consultar pagamentos.
 */
router.get('/', getPayments);

/**
 * @swagger
 * /api/payments/{id}:
 *   get:
 *     summary: Consultar pagamento por ID
 *     description: Busca um pagamento cadastrado utilizando seu identificador UUID.
 *     tags: [Payments]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Identificador único do pagamento.
 *         example: dd1aa431-f7d1-4fab-8c72-d8f61b07cd11
 *     responses:
 *       200:
 *         description: Pagamento encontrado.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PaymentDetailResponse'
 *             example:
 *               status: success
 *               data:
 *                 id: dd1aa431-f7d1-4fab-8c72-d8f61b07cd11
 *                 gateway_payment_id: cs_test_exemplo123
 *                 checkout_url: https://checkout.stripe.com/c/pay/cs_test_exemplo123
 *                 amount: '150.50'
 *                 currency: BRL
 *                 method: PIX
 *                 status: PENDING
 *                 description: Pagamento de teste
 *                 external_reference: PEDIDO-001
 *                 gateway_response: null
 *                 createdAt: '2026-12-03T23:44:02.000Z'
 *                 updatedAt: '2026-12-03T23:44:02.000Z'
 *       400:
 *         description: O ID informado não possui um formato UUID válido.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               status: error
 *               message: O ID informado não possui um formato UUID válido.
 *       404:
 *         description: Pagamento não encontrado.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               status: error
 *               message: Pagamento não encontrado.
 *       500:
 *         description: Erro interno ao consultar pagamento.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               status: error
 *               message: Erro interno ao consultar pagamento.
 */
router.get('/:id', getPaymentById);

/**
 * @swagger
 * /api/payments/{id}/cancel:
 *   patch:
 *     summary: Cancelar um pagamento
 *     description: Cancela um pagamento que ainda esteja com status PENDING. Pagamentos em outros estados não podem ser cancelados.
 *     tags: [Payments]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Identificador único do pagamento.
 *         example: dd1aa431-f7d1-4fab-8c72-d8f61b07cd11
 *     responses:
 *       200:
 *         description: Pagamento cancelado com sucesso.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PaymentResponse'
 *             example:
 *               status: success
 *               message: Pagamento cancelado com sucesso.
 *               data:
 *                 id: dd1aa431-f7d1-4fab-8c72-d8f61b07cd11
 *                 gateway_payment_id: cs_test_exemplo123
 *                 checkout_url: https://checkout.stripe.com/c/pay/cs_test_exemplo123
 *                 amount: '150.50'
 *                 currency: BRL
 *                 method: PIX
 *                 status: CANCELLED
 *                 description: Pagamento de teste
 *                 external_reference: PEDIDO-001
 *                 gateway_response: null
 *                 createdAt: '2026-12-03T23:44:02.000Z'
 *                 updatedAt: '2026-12-03T23:50:02.000Z'
 *       400:
 *         description: O ID informado não possui um formato UUID válido.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               status: error
 *               message: O ID informado não possui um formato UUID válido.
 *       404:
 *         description: Pagamento não encontrado.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               status: error
 *               message: Pagamento não encontrado.
 *       409:
 *         description: O pagamento não está pendente e não pode ser cancelado.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               status: error
 *               message: Não é possível cancelar um pagamento com status PAID.
 *       500:
 *         description: Erro interno ao cancelar pagamento.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               status: error
 *               message: Erro interno ao cancelar pagamento.
 */
router.patch('/:id/cancel', cancelPayment);

module.exports = router;