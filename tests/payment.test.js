const request = require('supertest');
const app = require('../src/app');

jest.mock('../src/models/Payment', () => ({
    create: jest.fn(),
    findOne: jest.fn(),
    findAll: jest.fn(),
    findByPk: jest.fn()
}));

jest.mock('../src/services/gatewayService', () => ({
    createGatewayPayment: jest.fn(),
    getGatewayPaymentStatus: jest.fn()
}));

const Payment = require('../src/models/Payment');
const paymentService = require('../src/services/paymentService');
const gatewayService = require('../src/services/gatewayService');

describe('Pagamentos - Criação', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('deve rejeitar uma requisição cujo corpo não seja um objeto', async () => {
        const response = await request(app)
            .post('/api/payments')
            .send([{
                amount: 100,
                method: 'PIX'
            }]);

        expect(response.status).toBe(400);
        expect(response.body.status).toBe('error');
        expect(response.body.details).toContain(
            'O corpo da requisição deve ser um objeto JSON válido.'
        );

        expect(Payment.create).not.toHaveBeenCalled();
    });

    it('deve criar um pagamento com dados válidos', async () => {
        const payment = {
            id: 'dd1aa431-f7d1-4fab-8c72-d8f61b07cd11',
            amount: '150.50',
            currency: 'BRL',
            method: 'PIX',
            description: 'Pagamento de teste',
            external_reference: 'PEDIDO-001',
            status: 'PENDING',
            update: jest.fn().mockImplementation(async (data) => {
                Object.assign(payment, data);
                return payment;
            })
        };

        Payment.create.mockResolvedValue(payment);

        gatewayService.createGatewayPayment.mockResolvedValue({
            gateway_payment_id: 'cs_test_123456',
            checkout_url: 'https://checkout.stripe.com/test',
            gateway_response: {
                id: 'cs_test_123456',
                status: 'open'
            }
        });

        const response = await request(app)
            .post('/api/payments')
            .send({
                amount: 150.50,
                currency: 'BRL',
                method: 'PIX',
                description: 'Pagamento de teste',
                external_reference: 'PEDIDO-001'
            });

        expect(response.status).toBe(201);
        expect(response.body.status).toBe('success');
        expect(response.body.data.status).toBe('PENDING');
        expect(response.body.data.gateway_payment_id).toBe('cs_test_123456');
        expect(response.body.data.checkout_url).toBe(
            'https://checkout.stripe.com/test'
        );

        expect(Payment.create).toHaveBeenCalledTimes(1);
        expect(gatewayService.createGatewayPayment).toHaveBeenCalledTimes(1);
        expect(payment.update).toHaveBeenCalledTimes(1);
    });

    it('deve marcar o pagamento como FAILED quando o Stripe falhar', async () => {
        const payment = {
            id: 'dd1aa431-f7d1-4fab-8c72-d8f61b07cd11',
            status: 'PENDING',
            update: jest.fn().mockImplementation(async (data) => {
                Object.assign(payment, data);
                return payment;
            })
        };

        Payment.create.mockResolvedValue(payment);

        gatewayService.createGatewayPayment.mockRejectedValue(
            new Error('Falha de conexão com Stripe')
        );

        const response = await request(app)
            .post('/api/payments')
            .send({
                amount: 100,
                currency: 'BRL',
                method: 'PIX'
            });

        expect(response.status).toBe(502);
        expect(response.body.status).toBe('error');

        expect(payment.update).toHaveBeenCalledWith({
            status: 'FAILED',
            gateway_response: {
                error: 'Falha ao criar a sessão de pagamento no gateway.'
            }
        });

        expect(payment.status).toBe('FAILED');
    });

    it('deve rejeitar um pagamento com valor negativo', async () => {
        const response = await request(app)
            .post('/api/payments')
            .send({
                amount: -50,
                currency: 'BRL',
                method: 'PIX'
            });

        expect(response.status).toBe(400);
        expect(response.body.status).toBe('error');
        expect(response.body.details).toBeDefined();
        expect(Payment.create).not.toHaveBeenCalled();
    });

    it('deve rejeitar um método de pagamento inválido', async () => {
        const response = await request(app)
            .post('/api/payments')
            .send({
                amount: 100,
                currency: 'BRL',
                method: 'DINHEIRO'
            });

        expect(response.status).toBe(400);
        expect(response.body.status).toBe('error');
        expect(Payment.create).not.toHaveBeenCalled();
    });

    it('deve rejeitar um pagamento com referência externa duplicada', async () => {
        Payment.findOne.mockResolvedValue({
            id: 'pagamento-existente',
            external_reference: 'PEDIDO-001'
        });

        const response = await request(app)
            .post('/api/payments')
            .send({
                amount: 150.50,
                currency: 'BRL',
                method: 'PIX',
                external_reference: 'PEDIDO-001'
            });

        expect(response.status).toBe(409);
        expect(response.body.status).toBe('error');
        expect(response.body.message).toBe(
            'Já existe um pagamento com essa referência externa.'
        );

        expect(Payment.create).not.toHaveBeenCalled();
        expect(gatewayService.createGatewayPayment).not.toHaveBeenCalled();
    });
});

describe('Pagamentos - Consulta e listagem', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('deve consultar um pagamento pelo ID', async () => {
        Payment.findByPk.mockResolvedValue({
            id: 'dd1aa431-f7d1-4fab-8c72-d8f61b07cd11',
            amount: '150.50',
            currency: 'BRL',
            method: 'PIX',
            status: 'PENDING'
        });

        const response = await request(app)
            .get('/api/payments/dd1aa431-f7d1-4fab-8c72-d8f61b07cd11');

        expect(response.status).toBe(200);
        expect(response.body.status).toBe('success');
        expect(response.body.data.id).toBe(
            'dd1aa431-f7d1-4fab-8c72-d8f61b07cd11'
        );
        expect(Payment.findByPk).toHaveBeenCalledTimes(1);
    });

    it('deve retornar 404 quando o pagamento não existir', async () => {
        Payment.findByPk.mockResolvedValue(null);

        const response = await request(app)
            .get('/api/payments/dd1aa431-f7d1-4fab-8c72-d8f61b07cd11');

        expect(response.status).toBe(404);
        expect(response.body.status).toBe('error');
        expect(response.body.message).toBe('Pagamento não encontrado.');
    });

    it('deve listar os pagamentos cadastrados', async () => {
        Payment.findAll.mockResolvedValue([
            {
                id: 'pagamento-1',
                amount: '150.50',
                status: 'PENDING'
            },
            {
                id: 'pagamento-2',
                amount: '200.00',
                status: 'PAID'
            }
        ]);

        const response = await request(app)
            .get('/api/payments');

        expect(response.status).toBe(200);
        expect(response.body.status).toBe('success');
        expect(response.body.results).toBe(2);
        expect(response.body.data).toHaveLength(2);
        expect(Payment.findAll).toHaveBeenCalledTimes(1);
    });

    it('deve retornar 400 quando o ID não possuir formato UUID válido', async () => {
        const response = await request(app)
            .get('/api/payments/id-invalido');

        expect(response.status).toBe(400);
        expect(response.body.status).toBe('error');
        expect(response.body.message).toBe(
            'O ID informado não possui um formato UUID válido.'
        );

        expect(Payment.findByPk).not.toHaveBeenCalled();
    });
});

describe('Pagamentos - Cancelamento', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('deve cancelar um pagamento pendente com sucesso', async () => {
        const payment = {
            id: '123',
            status: 'PENDING',
            update: jest.fn().mockImplementation(async (data) => {
                Object.assign(payment, data);
                return payment;
            })
        };

        Payment.findByPk.mockResolvedValue(payment);

        const result = await paymentService.cancelPayment('123');

        expect(Payment.findByPk).toHaveBeenCalledWith('123');
        expect(payment.update).toHaveBeenCalledWith({
            status: 'CANCELLED'
        });
        expect(result.status).toBe('CANCELLED');
    });

    it('não deve cancelar um pagamento inexistente', async () => {
        Payment.findByPk.mockResolvedValue(null);

        await expect(
            paymentService.cancelPayment('123')
        ).rejects.toMatchObject({
            statusCode: 404,
            message: 'Pagamento não encontrado.'
        });
    });

    it('não deve cancelar um pagamento que já foi pago', async () => {
        const payment = {
            id: '123',
            status: 'PAID',
            update: jest.fn()
        };

        Payment.findByPk.mockResolvedValue(payment);

        await expect(
            paymentService.cancelPayment('123')
        ).rejects.toMatchObject({
            statusCode: 409
        });

        expect(payment.update).not.toHaveBeenCalled();
    });

    it('não deve cancelar um pagamento que já foi cancelado', async () => {
        const payment = {
            id: '123',
            status: 'CANCELLED',
            update: jest.fn()
        };

        Payment.findByPk.mockResolvedValue(payment);

        await expect(
            paymentService.cancelPayment('123')
        ).rejects.toMatchObject({
            statusCode: 409
        });

        expect(payment.update).not.toHaveBeenCalled();
    });
});

describe('PATCH /api/payments/:id/cancel', () => {
    const paymentId = 'dd1aa431-f7d1-4fab-8c72-d8f61b07cd11';

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('deve cancelar um pagamento pendente e retornar HTTP 200', async () => {
        const payment = {
            id: paymentId,
            status: 'PENDING',
            update: jest.fn(async function (data) {
                Object.assign(this, data);
                return this;
            })
        };

        Payment.findByPk.mockResolvedValue(payment);

        const response = await request(app)
            .patch(`/api/payments/${paymentId}/cancel`);

        expect(response.status).toBe(200);
        expect(response.body.status).toBe('success');
        expect(response.body.message).toBe('Pagamento cancelado com sucesso.');
        expect(response.body.data.status).toBe('CANCELLED');
        expect(payment.update).toHaveBeenCalledWith({
            status: 'CANCELLED'
        });
    });

    it('deve retornar HTTP 400 quando o ID for inválido', async () => {
        const response = await request(app)
            .patch('/api/payments/id-invalido/cancel');

        expect(response.status).toBe(400);
        expect(response.body.status).toBe('error');
    });

    it('deve retornar HTTP 404 quando o pagamento não existir', async () => {
        Payment.findByPk.mockResolvedValue(null);

        const response = await request(app)
            .patch(`/api/payments/${paymentId}/cancel`);

        expect(response.status).toBe(404);
        expect(response.body.status).toBe('error');
        expect(response.body.message).toBe('Pagamento não encontrado.');
    });

    it('deve retornar HTTP 409 quando o pagamento não estiver pendente', async () => {
        Payment.findByPk.mockResolvedValue({
            id: paymentId,
            status: 'PAID'
        });

        const response = await request(app)
            .patch(`/api/payments/${paymentId}/cancel`);

        expect(response.status).toBe(409);
        expect(response.body.status).toBe('error');
        expect(response.body.message).toContain('PAID');
    });
});