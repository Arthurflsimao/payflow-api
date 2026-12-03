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

module.exports = {
    createPayment
};
