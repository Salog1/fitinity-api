## Integrantes

- Nicolas Duarte Umbelino 
- RA: 1430482221006

# Fitinity Community API

API REST em Node.js para a comunidade fitness **Fitinity Community**: cadastro e login com JWT, perfil com foto, publicações com imagem, curtidas e comentários.

## Tecnologias

Node.js, Express, PostgreSQL (`pg`), JWT (`jsonwebtoken`), bcrypt, Multer, Zod (validação), Helmet, CORS, express-rate-limit e Swagger UI.

## Pré-requisitos

- Node.js 18 ou superior
- PostgreSQL 13 ou superior em execução

## Instalação

```bash
git clone <url-do-repositorio>
cd fitinity-api
npm install
```

## Configuração

1. Crie o banco de dados:

   ```sql
   CREATE DATABASE fitinity;
   ```

2. Copie o arquivo de exemplo e preencha com seus dados:

   ```bash
   cp .env.example .env
   ```

   | Variável | Descrição |
   |---|---|
   | `PORT` | Porta da API (padrão 3000) |
   | `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Conexão com o PostgreSQL |
   | `JWT_SECRET` | Segredo para assinar os tokens (use um valor longo e aleatório) |
   | `JWT_EXPIRES_IN` | Validade do token (padrão `1d`) |
   | `UPLOAD_DIR` | Pasta das imagens (padrão `uploads`) |
   | `MAX_FILE_SIZE_MB` | Tamanho máximo por imagem (padrão 2) |

   Dica para gerar o segredo JWT: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

3. Crie as tabelas:

   ```bash
   npm run db:init
   ```

   Se você já tinha criado as tabelas com uma versão anterior do projeto, apague-as antes (`DROP TABLE comments, likes, posts, users CASCADE;`) e rode o comando de novo.

## Execução

```bash
npm run dev     # desenvolvimento (reinicia ao salvar)
npm start       # produção
```

- API: http://localhost:3000
- **Documentação Swagger:** http://localhost:3000/api/docs
- Health check: http://localhost:3000/health

## Testes

Com a API rodando, execute o roteiro automatizado da demonstração obrigatória:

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

| Código | Quando |
|---|---|
| 200 / 201 / 204 | Sucesso / criado / sem conteúdo |
| 400 | Dados inválidos |
| 401 | Token ausente, inválido ou expirado; login incorreto |
| 403 | Tentativa de alterar conteúdo de outro usuário |
| 404 | Recurso não encontrado |
| 409 | E-mail já cadastrado; curtida duplicada |
| 413 | Arquivo acima do limite |
| 415 | Tipo de arquivo não permitido |

### Exemplos com curl

```bash
curl -X POST http://localhost:3000/api/auth/register -H "Content-Type: application/json" \
  -d '{"name":"Maria","email":"maria@email.com","password":"senha12345"}'

curl -X POST http://localhost:3000/api/auth/login -H "Content-Type: application/json" \
  -d '{"email":"maria@email.com","password":"senha12345"}'

curl -X POST http://localhost:3000/api/posts -H "Authorization: Bearer $TOKEN" \
  -F "title=Treino de hoje" -F "content=Texto do artigo" -F "category=Mobility" -F "image=@foto.jpg"

curl "http://localhost:3000/api/posts?search=treino&sort=popular" -H "Authorization: Bearer $TOKEN"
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

**Fora do escopo desta entrega** (decisão do grupo): seguir/seguidores e sugestões de perfis, "perfil privado" que depende de seguidores, "people in common", galeria de várias imagens dentro do artigo e a opção de trocar a senha. Comentários não aparecem no protótipo, mas foram implementados porque o enunciado exige.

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

## Decisões técnicas

- **Camadas (routes → controllers → services → repositories):** cada camada tem uma responsabilidade; regras como "só o dono pode editar" ficam nos services, e o SQL fica isolado nos repositories.
- **Senhas:** hash com bcrypt (10 rounds); o hash nunca é retornado. Login responde com mensagem genérica para não revelar se o e-mail existe.
- **JWT:** o token carrega o id do usuário (`sub`) e expira conforme `JWT_EXPIRES_IN`. O middleware `auth` protege todas as rotas privadas.
- **Autorização:** o dono é verificado no service antes de editar/excluir; outro usuário recebe **403**.
- **Upload seguro:** limite de tamanho, lista de tipos (JPG/PNG/WEBP), verificação da assinatura real do arquivo (não confia só no MIME/extensão), nome aleatório gerado pelo servidor e extensão derivada do tipo. Se a requisição falha depois do upload, o arquivo é apagado. Ao substituir/excluir imagem, a antiga é removida do disco.
- **Validação:** Zod valida body, params e query; erros voltam padronizados com o campo problemático.
- **Segurança extra:** Helmet, CORS, limite de corpo JSON, rate limit global e mais rígido em login/cadastro, queries parametrizadas (sem SQL injection), `.env` fora do Git.
- **Curtidas:** restrição `UNIQUE (user_id, post_id)` no banco garante uma curtida por usuário, mesmo com requisições simultâneas.
- **Paginação** em publicações e comentários.