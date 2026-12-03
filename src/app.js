const express = require('express');
const helmet = require('helmet');

const paymentRoutes = require('./routes/paymentRoutes');

const app = express();

app.use(helmet());
app.use(express.json());

app.get('/api/health', (req, res) => {
    return res.status(200).json({
        status: 'success',
        message: 'PayFlow API is running',
        timestamp: new Date().toISOString()
    });
});

app.use('/api/payments', paymentRoutes);

module.exports = app;