require('dotenv').config();

const app = require('./app');
const sequelize = require('./config/database');
const Payment = require('./models/Payment');

const PORT = process.env.PORT || 3000;

async function startServer() {
    try {
        await sequelize.authenticate();

        console.log('MySQL conectado com sucesso!');

        await sequelize.sync();

        console.log('Modelos sincronizados com sucesso!');

        app.listen(PORT, () => {
            console.log('PayFlow API iniciada com sucesso!');
            console.log(`Local: http://localhost:${PORT}`);
            console.log(`Health check: http://localhost:${PORT}/api/health`);
        });
    } catch (error) {
        console.error('Erro ao iniciar a aplicação:', error.message);
        process.exit(1);
    }
}

startServer();