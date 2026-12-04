const Stripe = require('stripe');

function getStripeClient() {
    const secretKey = process.env.STRIPE_SECRET_KEY;

    if (!secretKey) {
        throw new Error('STRIPE_SECRET_KEY não configurada.');
    }

    return new Stripe(secretKey);
}

module.exports = getStripeClient;