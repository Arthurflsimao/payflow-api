# PayFlow API

API REST para criação, consulta e gerenciamento de pagamentos, desenvolvida como parte de um desafio técnico para Back-end Júnior.

## Tecnologias utilizadas

- Node.js
- JavaScript
- Express
- MySQL
- Sequelize
- Swagger / OpenAPI
- Jest
- Supertest
- Helmet
- dotenv

## Funcionalidades

- Criação de pagamentos.
- Consulta de pagamento por identificador (UUID).
- Listagem de pagamentos cadastrados.
- Cancelamento de pagamentos pendentes.
- Validação dos dados recebidos.
- Prevenção de referências externas duplicadas.
- Persistência de dados em MySQL.
- Documentação interativa com Swagger.
- Testes automatizados dos endpoints.

## Pré-requisitos

- Node.js 22 ou superior.
- npm.
- MySQL 8 ou superior.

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

Configure as seguintes variáveis:

```env
PORT=3000

DB_HOST=localhost
DB_PORT=3306
DB_NAME=payflow_db
DB_USER=payflow_user
DB_PASSWORD=sua_senha
```

Não compartilhe o arquivo `.env` nem envie credenciais para o GitHub.

## Banco de dados

Crie o banco de dados MySQL:

```sql
CREATE DATABASE payflow_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;
```

A aplicação utiliza Sequelize para sincronizar o modelo de pagamentos com o banco de dados na inicialização.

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

## Documentação Swagger

A documentação interativa está disponível em:

http://localhost:3000/api-docs

## Endpoints

| Método | Endpoint | Descrição |
|---|---|---|
| GET | /api/health | Verifica a disponibilidade da API |
| POST | /api/payments | Cria um pagamento |
| GET | /api/payments | Lista os pagamentos |
| GET | /api/payments/{id} | Consulta um pagamento por UUID |
| PATCH | /api/payments/{id}/cancel | Cancela um pagamento pendente |

### Métodos de pagamento aceitos

- PIX
- CREDIT_CARD
- BOLETO

### Status de pagamento

- PENDING
- PAID
- FAILED
- CANCELLED

## Testes automatizados

Execute os testes com:

```bash
npm test
```

Os testes utilizam Jest e Supertest para verificar os endpoints, validações e respostas HTTP.

## Integração com gateway

A integração com o gateway Juntos Se Faz está prevista na arquitetura do projeto.

A implementação depende da obtenção das credenciais e da documentação oficial da API. Até o momento, o serviço de integração está preparado como estrutura inicial, mas ainda não realiza chamadas reais ao gateway.

## Uso de inteligência artificial

Ferramentas de inteligência artificial foram utilizadas como apoio durante o desenvolvimento, principalmente para:

- Auxílio na organização da arquitetura.
- Revisão de código e identificação de possíveis melhorias.
- Apoio na elaboração de testes automatizados.
- Consulta sobre documentação Swagger.

As sugestões foram analisadas e verificadas durante a implementação, com execução manual da API e testes automatizados.

## Autor

Arthur Felix Latorre Simão