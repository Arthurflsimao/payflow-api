const request = require('supertest');
const app = require('../src/app');

jest.mock('../src/models/Payment', () => ({
    create: jest.fn(),
    findOne: jest.fn(),
    findAll: jest.fn(),
    findByPk: jest.fn()
}));

const Payment = require('../src/models/Payment');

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
        Payment.create.mockResolvedValue({
            id: 'dd1aa431-f7d1-4fab-8c72-d8f61b07cd11',
            amount: '150.50',
            currency: 'BRL',
            method: 'PIX',
            description: 'Pagamento de teste',
            external_reference: 'PEDIDO-001',
            status: 'PENDING'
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
        expect(Payment.create).toHaveBeenCalledTimes(1);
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
