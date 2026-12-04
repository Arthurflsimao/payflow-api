function validatePayment(data) {
    const errors = [];

    if (
        data === null ||
        typeof data !== 'object' ||
        Array.isArray(data)
    ) {
        return ['O corpo da requisição deve ser um objeto JSON válido.'];
    }

    const {
        amount,
        currency,
        method,
        description,
        external_reference
    } = data;

    if (amount === undefined || amount === null || amount === '') {
        errors.push('O valor do pagamento é obrigatório.');
    } else if (
        typeof amount !== 'number' ||
        !Number.isFinite(amount) ||
        amount <= 0 ||
        !/^\d{1,8}(\.\d{1,2})?$/.test(String(amount))
    ) {
        errors.push('O valor deve ser um número positivo com até duas casas decimais.');
    }

    if (currency !== undefined && currency !== 'BRL') {
        errors.push('A moeda aceita atualmente é BRL.');
    }

    const allowedMethods = ['PIX', 'CREDIT_CARD'];

    if (!method) {
        errors.push('O método de pagamento é obrigatório.');
    } else if (!allowedMethods.includes(method)) {
        errors.push('Método de pagamento inválido. Utilize PIX ou CREDIT_CARD.');
    }

    if (description !== undefined && (
        typeof description !== 'string' || description.length > 255
    )) {
        errors.push('A descrição deve ter no máximo 255 caracteres.');
    }

    if (external_reference !== undefined && (
        typeof external_reference !== 'string' ||
        external_reference.length > 100
    )) {
        errors.push('A referência externa deve ter no máximo 100 caracteres.');
    }

    return errors;
}

module.exports = validatePayment;
