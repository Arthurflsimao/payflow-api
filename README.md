# PayFlow API

API REST para criação, consulta e gerenciamento de pagamentos, desenvolvida como parte de um desafio técnico para Back-end Júnior.

A aplicação utiliza o Stripe em ambiente de testes para criar sessões de pagamento e receber notificações de atualização de status por meio de webhooks.

## Tecnologias utilizadas

- Node.js
- JavaScript
- Express
- MySQL
- Sequelize
- Stripe
- Swagger / OpenAPI
- Jest
- Supertest
- Helmet
- dotenv

## Funcionalidades

- Criação de pagamentos por meio do Stripe Checkout.
- Consulta de pagamento por identificador (UUID).
- Listagem de pagamentos cadastrados.
- Cancelamento de pagamentos pendentes na PayFlow.
- Validação dos dados recebidos.
- Prevenção de referências externas duplicadas.
- Persistência de dados em MySQL.
- Integração com Stripe em ambiente de testes.
- Recebimento e validação de webhooks do Stripe.
- Atualização automática do status dos pagamentos por eventos do gateway.
- Documentação interativa com Swagger.
- Testes automatizados com Jest e Supertest.

## Métodos de pagamento aceitos

- PIX
- CREDIT_CARD

A integração utiliza exclusivamente o ambiente de testes do Stripe.

## Status de pagamento

- `PENDING`: pagamento criado e aguardando confirmação.
- `PAID`: pagamento confirmado.
- `FAILED`: falha no processamento do pagamento.
- `CANCELLED`: pagamento cancelado ou sessão expirada.

## Pré-requisitos

- Node.js 22 ou superior.
- npm.
- MySQL 8 ou superior.
- Conta Stripe configurada para testes.
- Stripe CLI para encaminhamento local de webhooks.

## Instalação

Clone o repositório:

```bash
git clone https://github.com/Arthurflsimao/payflow-api.git
```

Acesse a pasta:

```bash
cd payflow-api
```

Instale as dependências:

```bash
npm install
```

## Configuração do ambiente

Crie um arquivo `.env` na raiz do projeto, utilizando o `.env.example` como referência.

Configure as variáveis:

```env
PORT=3000

DB_HOST=localhost
DB_PORT=3306
DB_NAME=payflow_db
DB_USER=seu_usuario
DB_PASSWORD=sua_senha

STRIPE_SECRET_KEY=sk_test_sua_chave_aqui
STRIPE_WEBHOOK_SECRET=whsec_sua_chave_aqui
```

As credenciais do Stripe devem pertencer ao ambiente de testes.

Não compartilhe o arquivo `.env` nem envie credenciais para o GitHub.

## Banco de dados

Crie o banco de dados MySQL:

```sql
CREATE DATABASE payflow_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;
```

A aplicação utiliza Sequelize para sincronizar o modelo de pagamentos com o banco de dados durante a inicialização.

## Executando a aplicação

Para iniciar em ambiente de desenvolvimento:

```bash
npm run dev
```

Para iniciar normalmente:

```bash
npm start
```

A API estará disponível em:

http://localhost:3000

## Integração com Stripe e webhooks

A aplicação utiliza o Stripe Checkout para criar sessões de pagamento em ambiente de testes.

Para receber os eventos localmente, autentique a Stripe CLI e execute:

```bash
stripe listen \
  --events checkout.session.completed,checkout.session.async_payment_succeeded,checkout.session.async_payment_failed,checkout.session.expired \
  --forward-to localhost:3000/api/webhooks/stripe
```

A Stripe CLI exibirá um segredo de assinatura para os webhooks. Configure esse valor na variável `STRIPE_WEBHOOK_SECRET` do arquivo `.env`.

Mantenha a Stripe CLI em execução enquanto estiver testando o recebimento dos eventos.

O status do pagamento é atualizado após a validação da assinatura e o processamento dos eventos recebidos. O redirecionamento do Checkout, por si só, não confirma um pagamento.

**Importante:** a integração está configurada para testes. Não utilize credenciais de produção nem realize cobranças reais.

## Documentação Swagger

A documentação interativa está disponível em:

http://localhost:3000/api-docs

## Endpoints

| Método | Endpoint | Descrição |
|---|---|---|
| GET | `/api/health` | Verifica a disponibilidade da API |
| POST | `/api/payments` | Cria um pagamento |
| GET | `/api/payments` | Lista os pagamentos |
| GET | `/api/payments/{id}` | Consulta um pagamento por UUID |
| PATCH | `/api/payments/{id}/cancel` | Cancela um pagamento pendente |
| POST | `/api/webhooks/stripe` | Recebe notificações do Stripe |

## Testes automatizados

Execute os testes com:

```bash
npm test
```

Os testes utilizam Jest e Supertest para verificar os endpoints, validações, regras de negócio, integração com o gateway e processamento de webhooks.

Os testes de integração com o Stripe utilizam mocks, evitando chamadas reais ao gateway durante a execução da suíte automatizada.

## Uso de inteligência artificial

Ferramentas de inteligência artificial foram utilizadas como apoio durante o desenvolvimento, principalmente para:

- Auxílio na organização da arquitetura.
- Revisão de código e identificação de possíveis melhorias.
- Apoio na elaboração de testes automatizados.
- Consulta e compreensão da documentação do Stripe e Swagger.

As sugestões foram analisadas e verificadas durante a implementação, com execução manual da API e testes automatizados.

## Autor

Arthur Felix Latorre Simão