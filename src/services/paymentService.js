const Payment = require('../models/Payment');
const validatePayment = require('../validations/paymentValidation');

async function createPayment(data) {
    const errors = validatePayment(data);

    if (errors.length > 0) {
        const error = new Error('Dados de pagamento inválidos.');
        error.statusCode = 400;
        error.details = errors;
        throw error;
    }

    // Verifica se a referência externa já está cadastrada.
    if (data.external_reference) {
        const existingPayment = await Payment.findOne({
            where: {
                external_reference: data.external_reference
            }
        });

        if (existingPayment) {
            const error = new Error(
                'Já existe um pagamento com essa referência externa.'
            );

            error.statusCode = 409;
            throw error;
        }
    }

    const payment = await Payment.create({
        amount: data.amount.toFixed(2),
        currency: data.currency || 'BRL',
        method: data.method,
        description: data.description || null,
        external_reference: data.external_reference || null,
        status: 'PENDING'
    });

    return payment;
}

// Cancela um pagamento que ainda está pendente.
async function cancelPayment(id) {
    const payment = await Payment.findByPk(id);

    if (!payment) {
        const error = new Error('Pagamento não encontrado.');
        error.statusCode = 404;
        throw error;
    }

    if (payment.status !== 'PENDING') {
        const error = new Error(
            `Não é possível cancelar um pagamento com status ${payment.status}.`
        );

        error.statusCode = 409;
        throw error;
    }

    await payment.update({
        status: 'CANCELLED'
    });

    return payment;
}

module.exports = {
    createPayment,
    cancelPayment
};