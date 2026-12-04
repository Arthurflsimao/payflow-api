const getStripeClient = require('../src/config/stripe');
const {
    createGatewayPayment
} = require('../src/services/gatewayService');

jest.mock('../src/config/stripe');

describe('Gateway Service', () => {
    let mockCreate;

    beforeEach(() => {
        jest.clearAllMocks();

        mockCreate = jest.fn().mockResolvedValue({
            id: 'cs_test_123',
            url: 'https://checkout.stripe.com/test'
        });

        getStripeClient.mockReturnValue({
            checkout: {
                sessions: {
                    create: mockCreate
                }
            }
        });
    });

    test('deve enviar PIX quando o método for PIX', async () => {
        const payment = {
            id: 'payment-123',
            amount: '150.50',
            currency: 'BRL',
            method: 'PIX',
            description: 'Pagamento de teste'
        };

        await createGatewayPayment(payment);

        expect(mockCreate).toHaveBeenCalledWith(
            expect.objectContaining({
                allowed_payment_method_types: ['pix']
            }),
            {
                idempotencyKey: 'payment-payment-123'
            }
        );
    });

    test('deve enviar cartão quando o método for CREDIT_CARD', async () => {
        const payment = {
            id: 'payment-456',
            amount: '200.00',
            currency: 'BRL',
            method: 'CREDIT_CARD',
            description: 'Pagamento de teste'
        };

        await createGatewayPayment(payment);

        expect(mockCreate).toHaveBeenCalledWith(
            expect.objectContaining({
                allowed_payment_method_types: ['card']
            }),
            {
                idempotencyKey: 'payment-payment-456'
            }
        );
    });

    test('não deve criar sessão para método não suportado', async () => {
        const payment = {
            id: 'payment-789',
            amount: '100.00',
            currency: 'BRL',
            method: 'BOLETO'
        };

        await expect(
            createGatewayPayment(payment)
        ).rejects.toThrow(
            'Método de pagamento não suportado pelo Stripe.'
        );

        expect(mockCreate).not.toHaveBeenCalled();
    });
});
