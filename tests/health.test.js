const request = require('supertest');
const app = require('../src/app');

describe('Health Check', () => {
    it('deve retornar HTTP 200 e confirmar que a API está funcionando', async () => {
        const response = await request(app)
            .get('/api/health');

        expect(response.status).toBe(200);
        expect(response.body.status).toBe('success');
        expect(response.body.message).toBe('PayFlow API is running');
        expect(response.body.timestamp).toBeDefined();
    });
});
