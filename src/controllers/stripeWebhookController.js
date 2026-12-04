const getStripeClient = require('../config/stripe');
const Payment = require('../models/Payment');

async function handleStripeWebhook(req, res) {
    const signature = req.headers['stripe-signature'];
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!webhookSecret) {
        console.error('STRIPE_WEBHOOK_SECRET não configurada.');

        return res.status(500).json({
            status: 'error',
            message: 'Configuração do webhook indisponível.'
        });
    }

    if (!signature) {
        return res.status(400).json({
            status: 'error',
            message: 'Assinatura do webhook não informada.'
        });
    }

    let event;

    // Valida a assinatura usando o corpo original da requisição.
    try {
        const stripe = getStripeClient();

        event = stripe.webhooks.constructEvent(
            req.body,
            signature,
            webhookSecret
        );
    } catch (error) {
        console.error('Assinatura do webhook inválida:', error.message);

        return res.status(400).json({
            status: 'error',
            message: 'Webhook inválido.'
        });
    }

    try {
        const session = event.data.object;

        // Identifica o pagamento cadastrado na PayFlow.
        const paymentId =
            session.metadata?.paymentId ||
            session.client_reference_id;

        if (!paymentId) {
            return res.status(200).json({
                status: 'success',
                message: 'Evento recebido sem referência de pagamento.'
            });
        }

        const payment = await Payment.findByPk(paymentId);

        if (!payment) {
            return res.status(200).json({
                status: 'success',
                message: 'Evento recebido, mas pagamento não encontrado.'
            });
        }

        // Confere se a sessão recebida pertence ao pagamento encontrado.
        if (payment.gateway_payment_id !== session.id) {
            console.error('Sessão do Stripe não corresponde ao pagamento.');

            return res.status(400).json({
                status: 'error',
                message: 'Sessão de pagamento não corresponde ao registro.'
            });
        }

        // Não altera pagamentos que já possuem status final.
        if (payment.status !== 'PENDING') {
            return res.status(200).json({
                status: 'success',
                message: 'Pagamento já processado.'
            });
        }

        let newStatus = null;

        switch (event.type) {
            case 'checkout.session.completed':
            case 'checkout.session.async_payment_succeeded':
                if (session.payment_status === 'paid') {
                    newStatus = 'PAID';
                }
                break;

            case 'checkout.session.async_payment_failed':
                newStatus = 'FAILED';
                break;

            case 'checkout.session.expired':
                newStatus = 'CANCELLED';
                break;

            default:
                // Outros eventos não alteram o pagamento.
                break;
        }

        if (newStatus) {
            await payment.update({
                status: newStatus,
                gateway_response: session
            });
        }

        return res.status(200).json({
            status: 'success',
            message: 'Webhook processado.'
        });
    } catch (error) {
        console.error('Erro ao processar webhook do Stripe:', error);

        // Retornar 500 permite que o Stripe tente entregar o evento novamente.
        return res.status(500).json({
            status: 'error',
            message: 'Erro ao processar notificação de pagamento.'
        });
    }
}

module.exports = {
    handleStripeWebhook
};
