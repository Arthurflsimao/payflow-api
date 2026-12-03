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

module.exports = {
    createPayment,
    getPayments,
    getPaymentById
};