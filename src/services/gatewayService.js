const getStripeClient = require('../config/stripe');

// Cria uma sessão de pagamento no Stripe Checkout.
async function createGatewayPayment(payment) {
    const stripe = getStripeClient();

    const paymentMethodTypes = {
        PIX: 'pix',
        CREDIT_CARD: 'card'
    };

    const allowedPaymentMethod = paymentMethodTypes[payment.method];

    if (!allowedPaymentMethod) {
        throw new Error('Método de pagamento não suportado pelo Stripe.');
    }

    // Converte o valor para centavos sem depender de arredondamento
    // de números decimais em JavaScript.
    const [reais, centavos = ''] = String(payment.amount).split('.');
    const amountInCents = Number(
        reais + centavos.padEnd(2, '0')
    );

    const session = await stripe.checkout.sessions.create(
        {
            mode: 'payment',
            allowed_payment_method_types: [allowedPaymentMethod],

            line_items: [
                {
                    price_data: {
                        currency: payment.currency.toLowerCase(),
                        product_data: {
                            name: payment.description || 'Pagamento PayFlow'
                        },
                        unit_amount: amountInCents
                    },
                    quantity: 1
                }
            ],

            success_url:
                process.env.STRIPE_SUCCESS_URL ||
                'http://localhost:3000/api/health?checkout=success&session_id={CHECKOUT_SESSION_ID}',

            cancel_url:
                process.env.STRIPE_CANCEL_URL ||
                'http://localhost:3000/api/health?checkout=cancel',

            client_reference_id: payment.id,

            metadata: {
                paymentId: payment.id
            }
        },
        {
            idempotencyKey: `payment-${payment.id}`
        }
    );

    if (!session.url) {
        throw new Error('O Stripe não retornou o link de pagamento.');
    }

    return {
        gateway_payment_id: session.id,
        checkout_url: session.url,
        gateway_response: session
    };
}

// Consulta uma sessão de pagamento no Stripe.
async function getGatewayPaymentStatus(gatewayPaymentId) {
    const stripe = getStripeClient();

    const session = await stripe.checkout.sessions.retrieve(
        gatewayPaymentId
    );

    return {
        status: session.status,
        payment_status: session.payment_status,
        gateway_payment_id: session.id
    };
}

module.exports = {
    createGatewayPayment,
    getGatewayPaymentStatus
};
