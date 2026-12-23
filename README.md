
# People Manager

Sistema Full Stack para cadastro e gerenciamento de pessoas.

## Funcionalidades

- Cadastro de pessoas
- Listagem de pessoas
- Edição de registros
- Exclusão de registros
- Armazenamento persistente em JSON
- Interface responsiva
- API REST
- Suporte ao Docker

## Tecnologias

- Node.js
- Express.js
- HTML5
- CSS3
- JavaScript
- JSON
- Docker
- Docker Compose

## Executar localmente

    npm install
    npm start

Acesse:

http://localhost:3000

## Executar com Docker

    docker compose up -d --build

Acesse:

http://localhost:8080

## Endpoints da API

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | /api/health | Status da API |
| GET | /api/pessoas | Listar pessoas |
| GET | /api/pessoas/:id | Buscar pessoa |
| POST | /api/pessoas | Cadastrar pessoa |
| PUT | /api/pessoas/:id | Atualizar pessoa |
| DELETE | /api/pessoas/:id | Excluir pessoa |

## Objetivo

Projeto desenvolvido para aprendizado de desenvolvimento
Full Stack, integração de APIs e deploy de aplicações.

## Segurança

Projeto demonstrativo sem autenticação.
Utilize apenas dados fictícios.
