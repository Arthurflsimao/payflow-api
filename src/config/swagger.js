const swaggerJsdoc = require('swagger-jsdoc');

const options = {
    definition: {
        openapi: '3.0.0',

        info: {
            title: 'PayFlow API',
            version: '1.0.0',
            description:
                'API REST para criação e consulta de pagamentos, com integração ao Stripe em ambiente de testes.'
        },

        servers: [
            {
                url: 'http://localhost:3000',
                description: 'Ambiente local'
            }
        ],

        components: {
            schemas: {
                // Modelo completo de um pagamento
                Payment: {
                    type: 'object',
                    properties: {
                        id: {
                            type: 'string',
                            format: 'uuid',
                            example: 'dd1aa431-f7d1-4fab-8c72-d8f61b07cd11'
                        },
                        gateway_payment_id: {
                            type: 'string',
                            nullable: true,
                            example: 'cs_test_123'
                        },
                        checkout_url: {
                            type: 'string',
                            format: 'uri',
                            nullable: true,
                            example: 'https://checkout.stripe.com/c/pay/cs_test_123'
                        },
                        amount: {
                            type: 'string',
                            example: '150.50'
                        },
                        currency: {
                            type: 'string',
                            example: 'BRL'
                        },
                        method: {
                            type: 'string',
                            enum: ['PIX', 'CREDIT_CARD'],
                            example: 'PIX'
                        },
                        status: {
                            type: 'string',
                            enum: ['PENDING', 'PAID', 'FAILED', 'CANCELLED'],
                            example: 'PENDING'
                        },
                        description: {
                            type: 'string',
                            nullable: true,
                            example: 'Pagamento de teste'
                        },
                        external_reference: {
                            type: 'string',
                            nullable: true,
                            example: 'PEDIDO-001'
                        },
                        gateway_response: {
                            type: 'object',
                            nullable: true,
                            additionalProperties: true,
                            example: null
                        },
                        createdAt: {
                            type: 'string',
                            format: 'date-time',
                            example: '2026-12-03T23:44:02.000Z'
                        },
                        updatedAt: {
                            type: 'string',
                            format: 'date-time',
                            example: '2026-12-03T23:44:02.000Z'
                        }
                    }
                },

                // Dados necessários para criar um pagamento
                PaymentInput: {
                    type: 'object',
                    required: ['amount', 'method'],
                    properties: {
                        amount: {
                            type: 'number',
                            exclusiveMinimum: 0,
                            maximum: 99999999.99,
                            multipleOf: 0.01,
                            example: 150.50
                        },
                        currency: {
                            type: 'string',
                            enum: ['BRL'],
                            default: 'BRL'
                        },
                        method: {
                            type: 'string',
                            enum: ['PIX', 'CREDIT_CARD'],
                            example: 'PIX',
                            description:
                                'Método de pagamento escolhido. PIX ou cartão de crédito.'
                        },
                        description: {
                            type: 'string',
                            maxLength: 255,
                            example: 'Pagamento de teste'
                        },
                        external_reference: {
                            type: 'string',
                            maxLength: 100,
                            example: 'PEDIDO-001'
                        }
                    }
                },

                // Resposta de criação de pagamento
                PaymentResponse: {
                    type: 'object',
                    properties: {
                        status: {
                            type: 'string',
                            example: 'success'
                        },
                        message: {
                            type: 'string',
                            example: 'Pagamento criado com sucesso.'
                        },
                        data: {
                            $ref: '#/components/schemas/Payment'
                        }
                    }
                },

                // Resposta da consulta de um pagamento
                PaymentDetailResponse: {
                    type: 'object',
                    properties: {
                        status: {
                            type: 'string',
                            example: 'success'
                        },
                        data: {
                            $ref: '#/components/schemas/Payment'
                        }
                    }
                },

                // Resposta da listagem de pagamentos
                PaymentListResponse: {
                    type: 'object',
                    properties: {
                        status: {
                            type: 'string',
                            example: 'success'
                        },
                        results: {
                            type: 'integer',
                            example: 2
                        },
                        data: {
                            type: 'array',
                            items: {
                                $ref: '#/components/schemas/Payment'
                            }
                        }
                    }
                },

                // Resposta padronizada de erros
                ErrorResponse: {
                    type: 'object',
                    properties: {
                        status: {
                            type: 'string',
                            example: 'error'
                        },
                        message: {
                            type: 'string',
                            example: 'Dados de pagamento inválidos.'
                        },
                        details: {
                            type: 'array',
                            items: {
                                type: 'string'
                            },
                            example: [
                                'O valor deve ser um número positivo.'
                            ]
                        }
                    }
                }
            }
        }
    },

    apis: ['./src/routes/*.js', './src/app.js']
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
