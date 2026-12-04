const express = require('express');
const helmet = require('helmet');

const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');

const paymentRoutes = require('./routes/paymentRoutes');
const stripeWebhookRoutes = require('./routes/stripeWebhookRoutes');

const app = express();

app.use(helmet());

// O webhook precisa receber o corpo original, antes do express.json().
app.use('/api/webhooks/stripe', stripeWebhookRoutes);

app.use(express.json());

// Documentação Swagger
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));


/**
 * @swagger
 * /api/health:
 *   get:
 *     summary: Verificar disponibilidade da API
 *     description: Retorna o estado atual da aplicação e o horário da consulta.
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: API funcionando normalmente.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 message:
 *                   type: string
 *                   example: PayFlow API is running
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                   example: '2026-12-03T23:50:40.000Z'
 */
app.get('/api/health', (req, res) => {
    return res.status(200).json({
        status: 'success',
        message: 'PayFlow API is running',
        timestamp: new Date().toISOString()
    });
});

app.use('/api/payments', paymentRoutes);

module.exports = app;
