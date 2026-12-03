// Documentação OpenAPI 3.0 da API (servida em /api/docs)

const bearer = [{ bearerAuth: [] }];
const ref = (name) => ({ $ref: `#/components/schemas/${name}` });
const json = (schema) => ({ 'application/json': { schema } });
const err = (description) => ({ description, content: json(ref('Error')) });
const idParam = { name: 'id', in: 'path', required: true, schema: { type: 'integer', minimum: 1 } };
const pageParams = [
  { name: 'page', in: 'query', schema: { type: 'integer', minimum: 1, default: 1 } },
  { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 50, default: 10 } },
];
const postFilters = [
  { name: 'search', in: 'query', description: 'Busca no título e no texto', schema: { type: 'string' } },
  { name: 'category', in: 'query', schema: { type: 'string', example: 'Nutrition' } },
  { name: 'sort', in: 'query', schema: { type: 'string', enum: ['recent', 'popular'], default: 'recent' } },
];
const success = (schema) => ({
  type: 'object',
  properties: { success: { type: 'boolean', example: true }, data: schema },
});
const successList = (schema) => ({
  type: 'object',
  properties: {
    success: { type: 'boolean', example: true },
    data: { type: 'array', items: schema },
    meta: ref('PageMeta'),
  },
});
const common = {
  400: err('Dados inválidos'),
  401: err('Token ausente, inválido ou expirado'),
};
const imageForm = (field, extra = {}) => ({
  required: true,
  content: {
    'multipart/form-data': {
      schema: {
        type: 'object',
        properties: { [field]: { type: 'string', format: 'binary', description: 'JPG, PNG ou WEBP, até MAX_FILE_SIZE_MB' }, ...extra },
      },
    },
  },
});

module.exports = {
  openapi: '3.0.3',
  info: {
    title: 'Fitinity Community API',
    version: '1.0.0',
    description:
      'API REST da comunidade fitness Fitinity. Faça login em /api/auth/login, copie o token e clique em "Authorize" para testar as rotas privadas.',
  },
  servers: [{ url: '/' }],
  tags: [{ name: 'Auth' }, { name: 'Usuários' }, { name: 'Publicações' }, { name: 'Curtidas' }, { name: 'Comentários' }],
  components: {
    securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
    schemas: {
      Error: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          message: { type: 'string', example: 'Dados inválidos.' },
          errors: {
            type: 'array',
            items: { type: 'object', properties: { field: { type: 'string' }, message: { type: 'string' } } },
          },
        },
      },
      PageMeta: {
        type: 'object',
        properties: { page: { type: 'integer' }, limit: { type: 'integer' }, total: { type: 'integer' }, totalPages: { type: 'integer' } },
      },
      User: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          name: { type: 'string' },
          email: { type: 'string' },
          headline: { type: 'string', nullable: true, example: 'you are what you eat' },
          avatar_url: { type: 'string', nullable: true, example: '/uploads/avatars/uuid.jpg' },
          cover_url: { type: 'string', nullable: true, example: '/uploads/covers/uuid.jpg' },
          phone: { type: 'string', nullable: true, example: '+44 20 1234-5678' },
          linkedin: { type: 'string', nullable: true },
          instagram: { type: 'string', nullable: true },
          show_phone: { type: 'boolean' },
          show_linkedin: { type: 'boolean' },
          show_instagram: { type: 'boolean' },
          created_at: { type: 'string', format: 'date-time' },
        },
      },
      PublicProfile: {
        type: 'object',
        description: 'Perfil visto por outras pessoas. Contatos marcados como privados vêm como null.',
        properties: {
          id: { type: 'integer' },
          name: { type: 'string' },
          headline: { type: 'string', nullable: true },
          avatar_url: { type: 'string', nullable: true },
          cover_url: { type: 'string', nullable: true },
          posts_count: { type: 'integer' },
          created_at: { type: 'string', format: 'date-time' },
          contacts: {
            type: 'object',
            properties: {
              email: { type: 'string' },
              phone: { type: 'string', nullable: true },
              linkedin: { type: 'string', nullable: true },
              instagram: { type: 'string', nullable: true },
            },
          },
        },
      },
      Author: {
        type: 'object',
        properties: { id: { type: 'integer' }, name: { type: 'string' }, avatar_url: { type: 'string', nullable: true } },
      },
      Post: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          title: { type: 'string' },
          content: { type: 'string' },
          category: { type: 'string', nullable: true, example: 'Nutrition' },
          image_url: { type: 'string', nullable: true, description: 'Imagem de capa do artigo' },
          author: ref('Author'),
          likes_count: { type: 'integer' },
          comments_count: { type: 'integer' },
          liked_by_me: { type: 'boolean' },
          created_at: { type: 'string', format: 'date-time' },
          updated_at: { type: 'string', format: 'date-time' },
        },
      },
      Comment: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          post_id: { type: 'integer' },
          content: { type: 'string' },
          author: ref('Author'),
          created_at: { type: 'string', format: 'date-time' },
          updated_at: { type: 'string', format: 'date-time' },
        },
      },
      LikeResult: {
        type: 'object',
        properties: { post_id: { type: 'integer' }, liked: { type: 'boolean' }, likes_count: { type: 'integer' } },
      },
    },
  },
  paths: {
    '/api/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Cadastrar usuário',
        requestBody: {
          required: true,
          content: json({
            type: 'object',
            required: ['name', 'email', 'password'],
            properties: {
              name: { type: 'string', example: 'Maria Silva' },
              email: { type: 'string', example: 'maria@email.com' },
              password: { type: 'string', minLength: 8, example: 'senha12345' },
            },
          }),
        },
        responses: { 201: { description: 'Usuário criado', content: json(success(ref('User'))) }, 400: common[400], 409: err('E-mail já cadastrado') },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Login (retorna token JWT)',
        requestBody: {
          required: true,
          content: json({
            type: 'object',
            required: ['email', 'password'],
            properties: { email: { type: 'string', example: 'maria@email.com' }, password: { type: 'string', example: 'senha12345' } },
          }),
        },
        responses: {
          200: {
            description: 'Login realizado',
            content: json(success({ type: 'object', properties: { token: { type: 'string' }, user: ref('User') } })),
          },
          400: common[400],
          401: err('Credenciais inválidas'),
        },
      },
    },
    '/api/users/me': {
      get: {
        tags: ['Usuários'],
        summary: 'Consultar perfil autenticado',
        security: bearer,
        responses: { 200: { description: 'Perfil', content: json(success(ref('User'))) }, 401: common[401] },
      },
      patch: {
        tags: ['Usuários'],
        summary: 'Atualizar perfil',
        security: bearer,
        requestBody: {
          required: true,
          content: json({
            type: 'object',
            properties: {
              name: { type: 'string' },
              email: { type: 'string' },
              headline: { type: 'string', nullable: true, example: 'you are what you eat' },
              phone: { type: 'string', nullable: true, example: '+44 20 1234-5678' },
              linkedin: { type: 'string', nullable: true },
              instagram: { type: 'string', nullable: true },
              show_phone: { type: 'boolean', description: 'Chave de privacidade: exibir telefone para outras pessoas' },
              show_linkedin: { type: 'boolean' },
              show_instagram: { type: 'boolean' },
            },
          }),
        },
        responses: { 200: { description: 'Perfil atualizado', content: json(success(ref('User'))) }, 400: common[400], 401: common[401], 409: err('E-mail já cadastrado') },
      },
      delete: {
        tags: ['Usuários'],
        summary: 'Excluir a própria conta ("leave account")',
        description: 'Exige a senha. Apaga também publicações, curtidas, comentários e imagens do usuário.',
        security: bearer,
        requestBody: {
          required: true,
          content: json({ type: 'object', required: ['password'], properties: { password: { type: 'string' } } }),
        },
        responses: { 204: { description: 'Conta excluída' }, 400: common[400], 401: common[401], 403: err('Senha incorreta') },
      },
    },
    '/api/users/me/cover': {
      post: {
        tags: ['Usuários'],
        summary: 'Enviar/substituir imagem de capa do perfil',
        security: bearer,
        requestBody: imageForm('cover'),
        responses: {
          200: { description: 'Capa atualizada (a anterior é apagada)', content: json(success(ref('User'))) },
          400: common[400],
          401: common[401],
          413: err('Arquivo acima do limite'),
          415: err('Tipo de arquivo inválido'),
        },
      },
      delete: {
        tags: ['Usuários'],
        summary: 'Excluir imagem de capa',
        security: bearer,
        responses: { 204: { description: 'Capa removida' }, 401: common[401], 404: err('Usuário sem capa') },
      },
    },
    '/api/users/me/posts': {
      get: {
        tags: ['Usuários'],
        summary: 'Meus artigos (aba "My articles")',
        security: bearer,
        parameters: [...pageParams, ...postFilters],
        responses: { 200: { description: 'Lista paginada', content: json(successList(ref('Post'))) }, 401: common[401] },
      },
    },
    '/api/users/me/favorites': {
      get: {
        tags: ['Usuários'],
        summary: 'Artigos que curti (aba "Favorites")',
        security: bearer,
        parameters: [...pageParams, ...postFilters],
        responses: { 200: { description: 'Lista paginada', content: json(successList(ref('Post'))) }, 401: common[401] },
      },
    },
    '/api/users/{id}': {
      get: {
        tags: ['Usuários'],
        summary: 'Perfil de outra pessoa (contatos privados ficam ocultos)',
        security: bearer,
        parameters: [idParam],
        responses: { 200: { description: 'Perfil', content: json(success(ref('PublicProfile'))) }, 401: common[401], 404: err('Usuário não encontrado') },
      },
    },
    '/api/users/{id}/posts': {
      get: {
        tags: ['Usuários'],
        summary: 'Artigos de outra pessoa',
        security: bearer,
        parameters: [idParam, ...pageParams, ...postFilters],
        responses: { 200: { description: 'Lista paginada', content: json(successList(ref('Post'))) }, 401: common[401], 404: err('Usuário não encontrado') },
      },
    },
    '/api/users/me/avatar': {
      post: {
        tags: ['Usuários'],
        summary: 'Enviar/substituir foto de perfil',
        security: bearer,
        requestBody: imageForm('avatar'),
        responses: {
          200: { description: 'Foto atualizada (a anterior é apagada)', content: json(success(ref('User'))) },
          400: common[400],
          401: common[401],
          413: err('Arquivo acima do limite'),
          415: err('Tipo de arquivo inválido'),
        },
      },
      delete: {
        tags: ['Usuários'],
        summary: 'Excluir foto de perfil',
        security: bearer,
        responses: { 204: { description: 'Foto removida' }, 401: common[401], 404: err('Usuário sem foto') },
      },
    },
    '/api/posts': {
      post: {
        tags: ['Publicações'],
        summary: 'Criar publicação/artigo (título, texto, categoria e capa opcional)',
        security: bearer,
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                required: ['title', 'content'],
                properties: {
                  title: { type: 'string', maxLength: 150 },
                  content: { type: 'string', maxLength: 20000 },
                  category: { type: 'string', maxLength: 50, example: 'Nutrition' },
                  image: { type: 'string', format: 'binary', description: 'Imagem de capa (JPG, PNG ou WEBP)' },
                },
              },
            },
          },
        },
        responses: { 201: { description: 'Publicação criada', content: json(success(ref('Post'))) }, 400: common[400], 401: common[401], 413: err('Arquivo acima do limite'), 415: err('Tipo de arquivo inválido') },
      },
      get: {
        tags: ['Publicações'],
        summary: 'Listar/buscar publicações (sort=popular retorna os "Trending")',
        security: bearer,
        parameters: [...pageParams, ...postFilters],
        responses: { 200: { description: 'Lista paginada', content: json(successList(ref('Post'))) }, 401: common[401] },
      },
    },
    '/api/posts/{id}': {
      get: {
        tags: ['Publicações'],
        summary: 'Consultar publicação',
        security: bearer,
        parameters: [idParam],
        responses: { 200: { description: 'Publicação', content: json(success(ref('Post'))) }, 401: common[401], 404: err('Não encontrada') },
      },
      patch: {
        tags: ['Publicações'],
        summary: 'Editar publicação própria',
        security: bearer,
        parameters: [idParam],
        requestBody: {
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  content: { type: 'string' },
                  category: { type: 'string', description: 'Texto vazio remove a categoria' },
                  image: { type: 'string', format: 'binary', description: 'Substitui a imagem atual' },
                  removeImage: { type: 'string', enum: ['true', 'false'], description: 'true remove a imagem atual' },
                },
              },
            },
          },
        },
        responses: { 200: { description: 'Publicação atualizada', content: json(success(ref('Post'))) }, 400: common[400], 401: common[401], 403: err('Publicação de outro usuário'), 404: err('Não encontrada') },
      },
      delete: {
        tags: ['Publicações'],
        summary: 'Excluir publicação própria',
        security: bearer,
        parameters: [idParam],
        responses: { 204: { description: 'Excluída' }, 401: common[401], 403: err('Publicação de outro usuário'), 404: err('Não encontrada') },
      },
    },
    '/api/posts/{id}/likes': {
      post: {
        tags: ['Curtidas'],
        summary: 'Curtir publicação',
        security: bearer,
        parameters: [idParam],
        responses: { 201: { description: 'Curtida registrada', content: json(success(ref('LikeResult'))) }, 401: common[401], 404: err('Publicação não encontrada'), 409: err('Já curtiu') },
      },
      delete: {
        tags: ['Curtidas'],
        summary: 'Remover curtida',
        security: bearer,
        parameters: [idParam],
        responses: { 200: { description: 'Curtida removida', content: json(success(ref('LikeResult'))) }, 401: common[401], 404: err('Publicação ou curtida não encontrada') },
      },
    },
    '/api/posts/{id}/comments': {
      post: {
        tags: ['Comentários'],
        summary: 'Comentar publicação',
        security: bearer,
        parameters: [idParam],
        requestBody: {
          required: true,
          content: json({ type: 'object', required: ['content'], properties: { content: { type: 'string', maxLength: 2000 } } }),
        },
        responses: { 201: { description: 'Comentário criado', content: json(success(ref('Comment'))) }, 400: common[400], 401: common[401], 404: err('Publicação não encontrada') },
      },
      get: {
        tags: ['Comentários'],
        summary: 'Listar comentários da publicação',
        security: bearer,
        parameters: [idParam, ...pageParams],
        responses: { 200: { description: 'Lista paginada', content: json(successList(ref('Comment'))) }, 401: common[401], 404: err('Publicação não encontrada') },
      },
    },
    '/api/comments/{id}': {
      patch: {
        tags: ['Comentários'],
        summary: 'Editar comentário próprio',
        security: bearer,
        parameters: [idParam],
        requestBody: {
          required: true,
          content: json({ type: 'object', required: ['content'], properties: { content: { type: 'string' } } }),
        },
        responses: { 200: { description: 'Comentário atualizado', content: json(success(ref('Comment'))) }, 400: common[400], 401: common[401], 403: err('Comentário de outro usuário'), 404: err('Não encontrado') },
      },
      delete: {
        tags: ['Comentários'],
        summary: 'Excluir comentário próprio',
        security: bearer,
        parameters: [idParam],
        responses: { 204: { description: 'Excluído' }, 401: common[401], 403: err('Comentário de outro usuário'), 404: err('Não encontrado') },
      },
    },
  },
};
