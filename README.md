## Integrante

- Nicolas Duarte Umbelino

- # Fitinity Community API

API REST em Node.js para a comunidade fitness **Fitinity Community**: cadastro e login com JWT, perfil com foto, publicações com imagem, curtidas e comentários.

## Tecnologias

Node.js, Express, PostgreSQL (`pg`), JWT (`jsonwebtoken`), bcrypt, Multer, Zod (validação), Helmet, CORS, express-rate-limit e Swagger UI.

## Pré-requisitos

- **Node.js 18 ou superior** (recomendado a versão LTS). Confira com `node -v`.
- **PostgreSQL 13 ou superior**, instalado e **em execução** (o instalador do Windows já inclui o pgAdmin). Anote a senha do usuário `postgres` definida na instalação.
- **Git**, para clonar o repositório.
- Um editor de código (ex.: VS Code). Todos os comandos abaixo são executados no terminal, dentro da pasta do projeto.

## Instalação

```bash
git clone https://github.com/Salog1/fitinity-api.git
cd fitinity-api
npm install
```

## Configuração

1. **Crie o banco de dados** `fitinity`, de uma das formas:

   - Pelo **pgAdmin**: clique com o botão direito em *Databases → Create → Database*, escreva `fitinity` e salve.
   - Ou pelo terminal:

     ```bash
     psql -U postgres -c "CREATE DATABASE fitinity;"
     ```

2. **Crie o arquivo `.env`** copiando o exemplo:

   ```bash
   cp .env.example .env        # Mac / Linux / Git Bash
   copy .env.example .env      # Windows (cmd)
   ```

   Abra o `.env` e preencha, no mínimo, `DB_PASSWORD` (a senha do `postgres`) e `JWT_SECRET`:

   | Variável | Descrição |
   |---|---|
   | `PORT` | Porta da API (padrão 3000) |
   | `DB_HOST`, `DB_PORT` | Endereço do PostgreSQL (padrão `localhost` e `5432`) |
   | `DB_USER` | Usuário do banco (padrão `postgres`) |
   | `DB_PASSWORD` | **Senha do usuário do PostgreSQL** (preencha com a sua) |
   | `DB_NAME` | Nome do banco (`fitinity`) |
   | `JWT_SECRET` | Segredo para assinar os tokens (**preencha** com um valor longo e aleatório) |
   | `JWT_EXPIRES_IN` | Validade do token (padrão `1d`) |
   | `UPLOAD_DIR` | Pasta das imagens (padrão `uploads`) |
   | `MAX_FILE_SIZE_MB` | Tamanho máximo por imagem (padrão 2) |

   Para gerar o JWT_SECRET:

   ```bash
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```

   O arquivo `.env` contém segredos e **não é versionado** (está no `.gitignore`).

3. **Crie as tabelas:**

   ```bash
   npm run db:init
   ```

   Deve aparecer: `Tabelas criadas/verificadas com sucesso.`

   Se já existirem tabelas, apague-as antes (`DROP TABLE comments, likes, posts, users CASCADE;`) e rode o comando de novo.

## Execução

Com o PostgreSQL em execução, inicie a API:

```bash
npm run dev     # desenvolvimento (reinicia ao salvar)
npm start       # produção
```

Deve aparecer `API rodando em http://localhost:3000`. **Deixe esse terminal aberto**: se ele for fechado, a API para.

- API: http://localhost:3000
- **Documentação Swagger:** http://localhost:3000/api/docs
- Health check: http://localhost:3000/health

### Problemas comuns

| Mensagem | Causa e solução |
|---|---|
| `Variáveis de ambiente ausentes` | O `.env` não existe ou tem campo vazio. Refaça o passo 2 da configuração. |
| `Não foi possível conectar ao banco de dados` | O PostgreSQL não está rodando, ou `DB_HOST`, `DB_PORT` ou `DB_NAME` estão errados. |
| `password authentication failed` | `DB_PASSWORD` não confere com a senha do usuário do PostgreSQL. |
| `database "fitinity" does not exist` | O banco não foi criado. Refaça o passo 1 da configuração. |
| `relation "users" does not exist` | As tabelas não foram criadas. Rode `npm run db:init`. |
| `EADDRINUSE` (porta em uso) | Já há algo na porta 3000. Feche o outro processo ou mude `PORT` no `.env`. |
| Erro ao instalar o `bcrypt` | Use o Node 18 ou 20 (LTS) e rode `npm install` de novo. |

## Testes

Com a API rodando em um terminal, abra um **segundo terminal** na pasta do projeto e execute o roteiro automatizado da demonstração obrigatória:

```bash
node scripts/smoke-test.js
```

Ele cobre: cadastro e e-mail duplicado, login válido/inválido, rota privada com e sem token, upload válido/inválido/acima do limite, CRUD de publicação, busca e favoritos, bloqueio de edição de conteúdo alheio, curtidas e comentários, privacidade do perfil e exclusão de conta. Guarde a saída como evidência dos testes.

Os testes manuais também podem ser feitos pelo Swagger (botão **Authorize** com o token do login), Postman ou Insomnia (importe `http://localhost:3000/api/docs.json`).

## Endpoints

Todas as rotas, exceto `/api/auth/*`, exigem o cabeçalho `Authorization: Bearer <token>`.

| Método | Endpoint | Finalidade |
|---|---|---|
| POST | `/api/auth/register` | Cadastrar usuário |
| POST | `/api/auth/login` | Login (retorna token JWT) |
| GET | `/api/users/me` | Perfil do usuário autenticado |
| PATCH | `/api/users/me` | Atualizar perfil (`name`, `email`, `headline`, `phone`, `linkedin`, `instagram`, `show_phone`, `show_linkedin`, `show_instagram`) |
| DELETE | `/api/users/me` | Excluir a própria conta ("leave account"; exige `password`) |
| POST | `/api/users/me/avatar` | Enviar/substituir foto (campo `avatar`) |
| DELETE | `/api/users/me/avatar` | Excluir foto |
| POST | `/api/users/me/cover` | Enviar/substituir capa do perfil (campo `cover`) |
| DELETE | `/api/users/me/cover` | Excluir capa |
| GET | `/api/users/me/posts` | Meus artigos (aba "My articles") |
| GET | `/api/users/me/favorites` | Artigos que curti (aba "Favorites") |
| GET | `/api/users/:id` | Perfil de outra pessoa (contatos privados ocultos) |
| GET | `/api/users/:id/posts` | Artigos de outra pessoa |
| POST | `/api/posts` | Criar publicação/artigo (`title`, `content`, `category` e `image` de capa opcionais) |
| GET | `/api/posts?page=1&limit=10&search=&category=&sort=` | Listar e buscar (`sort=popular` = Trending Articles) |
| GET | `/api/posts/:id` | Consultar publicação |
| PATCH | `/api/posts/:id` | Editar publicação própria (`title`, `content`, `category`, `image`, `removeImage=true`) |
| DELETE | `/api/posts/:id` | Excluir publicação própria |
| POST | `/api/posts/:id/likes` | Curtir |
| DELETE | `/api/posts/:id/likes` | Remover curtida |
| POST | `/api/posts/:id/comments` | Comentar |
| GET | `/api/posts/:id/comments` | Listar comentários |
| PATCH | `/api/comments/:id` | Editar comentário próprio |
| DELETE | `/api/comments/:id` | Excluir comentário próprio |

### Formato das respostas

```json
{ "success": true, "data": { }, "meta": { "page": 1, "limit": 10, "total": 25, "totalPages": 3 } }
```

```json
{ "success": false, "message": "Dados inválidos.", "errors": [{ "field": "email", "message": "E-mail inválido." }] }
```
## Aderência ao protótipo (Figma)

O protótipo é de uma comunidade de **artigos**; no enunciado eles são as "publicações". Mapeamento das telas para a API:

| Tela do protótipo | Endpoints |
|---|---|
| Welcome / sign up / login | `POST /api/auth/register`, `POST /api/auth/login` |
| Home (artigos, Trending, categorias) | `GET /api/posts` (`category`, `sort=popular`) |
| Search Result / not found | `GET /api/posts?search=` (lista vazia quando nada é encontrado) |
| Article (título, autor, data, imagem, coração) | `GET /api/posts/:id`, `POST/DELETE /api/posts/:id/likes` |
| My Profile_info (nome, e-mail, senha, privacidade, leave account) | `GET/PATCH/DELETE /api/users/me` |
| My Profile_my articles / favorites | `GET /api/users/me/posts`, `GET /api/users/me/favorites` |
| Profile_articles / Profile_connect (de outra pessoa) | `GET /api/users/:id/posts`, `GET /api/users/:id` |
| Foto e capa do perfil | `POST/DELETE /api/users/me/avatar` e `/cover` |

## Estrutura do projeto

```
src/
  config/         conexão com o banco, init-db e configuração de upload
  controllers/    recebem a requisição e devolvem a resposta
  services/       regras de negócio (autorização, upload, etc.)
  repositories/   consultas SQL
  middlewares/    auth (JWT), upload (Multer), validação e erros
  routes/         definição das rotas
  utils/          schemas Zod, AppError e helpers
  docs/           especificação OpenAPI
  app.js          configuração do Express
  server.js       inicialização
database/schema.sql   script das tabelas
docs/modelagem.md     diagrama do banco
scripts/smoke-test.js roteiro de testes
uploads/              imagens enviadas (não versionadas)
```
