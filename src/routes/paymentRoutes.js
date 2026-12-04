const express = require('express');

const router = express.Router();

const {
    createPayment,
    getPayments,
    getPaymentById
} = require('../controllers/paymentController');

/**
 * @swagger
 * /api/payments:
 *   post:
 *     summary: Criar um pagamento
 *     description: Valida os dados e registra um novo pagamento com status inicial PENDING.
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
 *       400:
 *         description: Dados de pagamento inválidos.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       409:
 *         description: Já existe um pagamento com essa referência externa.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Erro interno ao criar pagamento.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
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
 *       500:
 *         description: Erro interno ao consultar pagamentos.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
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
 *       400:
 *         description: O ID informado não possui um formato UUID válido.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Pagamento não encontrado.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Erro interno ao consultar pagamento.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/:id', getPaymentById);

module.exports = router;