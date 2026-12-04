async function createGatewayPayment(payment) {
    // TODO: Implementar integração com Juntos Se Faz.
    // Aguardando credenciais e documentação oficial do gateway.

    throw new Error(
        'Integração com o gateway ainda não configurada.'
    );
}

async function getGatewayPaymentStatus(gatewayPaymentId) {
    // TODO: Consultar o status no Juntos Se Faz.

    throw new Error(
        'Consulta ao gateway ainda não configurada.'
    );
}

module.exports = {
    createGatewayPayment,
    getGatewayPaymentStatus
};
