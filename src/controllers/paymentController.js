const paymentService = require('../services/paymentService');
const Payment = require('../models/Payment');

// Listar pagamentos
async function getPayments(req, res) {
    try {
        const payments = await Payment.findAll({
            order: [['created_at', 'DESC']]
        });

        return res.status(200).json({
            status: 'success',
            results: payments.length,
            data: payments
        });
    } catch (error) {
        console.error('Erro ao listar pagamentos:', error);

        return res.status(500).json({
            status: 'error',
            message: 'Erro interno ao consultar pagamentos.'
        });
    }
}

// Buscar pagamento por ID
async function getPaymentById(req, res) {
    try {
        const { id } = req.params;

        const uuidRegex =
            /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

        if (!uuidRegex.test(id)) {
            return res.status(400).json({
                status: 'error',
                message: 'O ID informado não possui um formato UUID válido.'
            });
        }

        const payment = await Payment.findByPk(id);

        if (!payment) {
            return res.status(404).json({
                status: 'error',
                message: 'Pagamento não encontrado.'
            });
        }

        return res.status(200).json({
            status: 'success',
            data: payment
        });
    } catch (error) {
        console.error('Erro ao buscar pagamento:', error);

        return res.status(500).json({
            status: 'error',
            message: 'Erro interno ao consultar pagamento.'
        });
    }
}

// Criar pagamento
async function createPayment(req, res) {
    try {
        const payment = await paymentService.createPayment(req.body);

        return res.status(201).json({
            status: 'success',
            message: 'Pagamento criado com sucesso.',
            data: payment
        });
    } catch (error) {
        console.error('Erro ao criar pagamento:', error);

        return res.status(error.statusCode || 500).json({
            status: 'error',
            message: error.message || 'Erro interno ao criar pagamento.',
            ...(error.details && { details: error.details })
        });
    }
}

// Cancelar pagamento
async function cancelPayment(req, res) {
    try {
        const { id } = req.params;

        const uuidRegex =
            /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

        if (!uuidRegex.test(id)) {
            return res.status(400).json({
                status: 'error',
                message: 'O ID informado não possui um formato UUID válido.'
            });
        }

        const payment = await paymentService.cancelPayment(id);

        return res.status(200).json({
            status: 'success',
            message: 'Pagamento cancelado com sucesso.',
            data: payment
        });
    } catch (error) {
        console.error('Erro ao cancelar pagamento:', error);

        return res.status(error.statusCode || 500).json({
            status: 'error',
            message: error.message || 'Erro interno ao cancelar pagamento.'
        });
    }
}

module.exports = {
    createPayment,
    getPayments,
    getPaymentById,
    cancelPayment
};
