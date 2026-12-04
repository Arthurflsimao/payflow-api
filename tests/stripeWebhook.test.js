const request = require('supertest');
const app = require('../src/app');

const Payment = require('../src/models/Payment');
const getStripeClient = require('../src/config/stripe');

jest.mock('../src/models/Payment', () => ({
    findByPk: jest.fn()
}));

jest.mock('../src/config/stripe', () => jest.fn());

describe('Stripe Webhook', () => {
    let constructEvent;

    beforeEach(() => {
        jest.clearAllMocks();

        constructEvent = jest.fn();

        getStripeClient.mockReturnValue({
            webhooks: {
                constructEvent
            }
        });

        process.env.STRIPE_WEBHOOK_SECRET = 'whsec_test_secret';
    });

    afterAll(() => {
        delete process.env.STRIPE_WEBHOOK_SECRET;
    });

    test('deve retornar 400 quando a assinatura for inválida', async () => {
        constructEvent.mockImplementation(() => {
            throw new Error('Assinatura inválida');
        });

        const response = await request(app)
            .post('/api/webhooks/stripe')
            .set('stripe-signature', 'assinatura-invalida')
            .set('Content-Type', 'application/json')
            .send({ teste: true });

        expect(response.status).toBe(400);
        expect(response.body.message).toBe('Webhook inválido.');
    });

    test('deve atualizar pagamento para PAID quando confirmado', async () => {
        const payment = {
            status: 'PENDING',
            gateway_payment_id: 'cs_test_123',
            update: jest.fn()
        };

        Payment.findByPk.mockResolvedValue(payment);

        constructEvent.mockReturnValue({
            type: 'checkout.session.completed',
            data: {
                object: {
                    id: 'cs_test_123',
                    payment_status: 'paid',
                    metadata: {
                        paymentId: 'payment-123'
                    }
                }
            }
        });

        const response = await request(app)
            .post('/api/webhooks/stripe')
            .set('stripe-signature', 'assinatura-valida')
            .set('Content-Type', 'application/json')
            .send({ teste: true });

        expect(response.status).toBe(200);
        expect(Payment.findByPk).toHaveBeenCalledWith('payment-123');

        expect(payment.update).toHaveBeenCalledWith(
            expect.objectContaining({
                status: 'PAID'
            })
        );
    });

    test('deve atualizar pagamento para FAILED quando o pagamento falhar', async () => {
        const payment = {
            status: 'PENDING',
            gateway_payment_id: 'cs_test_456',
            update: jest.fn()
        };

        Payment.findByPk.mockResolvedValue(payment);

        constructEvent.mockReturnValue({
            type: 'checkout.session.async_payment_failed',
            data: {
                object: {
                    id: 'cs_test_456',
                    payment_status: 'unpaid',
                    metadata: {
                        paymentId: 'payment-456'
                    }
                }
            }
        });

        const response = await request(app)
            .post('/api/webhooks/stripe')
            .set('stripe-signature', 'assinatura-valida')
            .set('Content-Type', 'application/json')
            .send({ teste: true });

        expect(response.status).toBe(200);

        expect(payment.update).toHaveBeenCalledWith(
            expect.objectContaining({
                status: 'FAILED'
            })
        );
    });

    test('não deve alterar pagamento que já foi processado', async () => {
        const payment = {
            status: 'PAID',
            gateway_payment_id: 'cs_test_789',
            update: jest.fn()
        };

        Payment.findByPk.mockResolvedValue(payment);

        constructEvent.mockReturnValue({
            type: 'checkout.session.completed',
            data: {
                object: {
                    id: 'cs_test_789',
                    payment_status: 'paid',
                    metadata: {
                        paymentId: 'payment-789'
                    }
                }
            }
        });

        const response = await request(app)
            .post('/api/webhooks/stripe')
            .set('stripe-signature', 'assinatura-valida')
            .set('Content-Type', 'application/json')
            .send({ teste: true });

        expect(response.status).toBe(200);
        expect(payment.update).not.toHaveBeenCalled();
    });

    test('deve rejeitar webhook cuja sessão não corresponde ao pagamento', async () => {
        const payment = {
            status: 'PENDING',
            gateway_payment_id: 'cs_test_correto',
            update: jest.fn()
        };

        Payment.findByPk.mockResolvedValue(payment);

        constructEvent.mockReturnValue({
            type: 'checkout.session.completed',
            data: {
                object: {
                    id: 'cs_test_diferente',
                    payment_status: 'paid',
                    metadata: {
                        paymentId: 'payment-123'
                    }
                }
            }
        });

        const response = await request(app)
            .post('/api/webhooks/stripe')
            .set('stripe-signature', 'assinatura-valida')
            .set('Content-Type', 'application/json')
            .send({ teste: true });

        expect(response.status).toBe(400);

        expect(response.body.message).toBe(
            'Sessão de pagamento não corresponde ao registro.'
        );

        expect(payment.update).not.toHaveBeenCalled();
    });

    test('deve retornar 400 quando a assinatura não for informada', async () => {
        const response = await request(app)
            .post('/api/webhooks/stripe')
            .set('Content-Type', 'application/json')
            .send({ teste: true });

        expect(response.status).toBe(400);

        expect(response.body.message).toBe(
            'Assinatura do webhook não informada.'
        );

        expect(constructEvent).not.toHaveBeenCalled();
    });

    test('deve retornar sucesso quando o pagamento não for encontrado', async () => {
        Payment.findByPk.mockResolvedValue(null);

        constructEvent.mockReturnValue({
            type: 'checkout.session.completed',
            data: {
                object: {
                    id: 'cs_test_nao_encontrado',
                    payment_status: 'paid',
                    metadata: {
                        paymentId: 'payment-inexistente'
                    }
                }
            }
        });

        const response = await request(app)
            .post('/api/webhooks/stripe')
            .set('stripe-signature', 'assinatura-valida')
            .set('Content-Type', 'application/json')
            .send({ teste: true });

        expect(response.status).toBe(200);

        expect(response.body.message).toBe(
            'Evento recebido, mas pagamento não encontrado.'
        );

        expect(Payment.findByPk).toHaveBeenCalledWith(
            'payment-inexistente'
        );
    });

    test('deve retornar 500 quando o segredo do webhook não estiver configurado', async () => {
        delete process.env.STRIPE_WEBHOOK_SECRET;

        const response = await request(app)
            .post('/api/webhooks/stripe')
            .set('stripe-signature', 'assinatura-valida')
            .set('Content-Type', 'application/json')
            .send({ teste: true });

        expect(response.status).toBe(500);

        expect(response.body.message).toBe(
            'Configuração do webhook indisponível.'
        );

        expect(constructEvent).not.toHaveBeenCalled();
    });

    test('não deve marcar como PAID quando a sessão ainda estiver unpaid', async () => {
        const payment = {
            status: 'PENDING',
            gateway_payment_id: 'cs_test_unpaid',
            update: jest.fn()
        };

        Payment.findByPk.mockResolvedValue(payment);

        constructEvent.mockReturnValue({
            type: 'checkout.session.completed',
            data: {
                object: {
                    id: 'cs_test_unpaid',
                    payment_status: 'unpaid',
                    metadata: {
                        paymentId: 'payment-unpaid'
                    }
                }
            }
        });

        const response = await request(app)
            .post('/api/webhooks/stripe')
            .set('stripe-signature', 'assinatura-valida')
            .set('Content-Type', 'application/json')
            .send({ teste: true });

        expect(response.status).toBe(200);
        expect(Payment.findByPk).toHaveBeenCalledWith('payment-unpaid');
        expect(payment.update).not.toHaveBeenCalled();
        expect(payment.status).toBe('PENDING');
    });
});
