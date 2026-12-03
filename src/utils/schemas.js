const { z } = require('zod');

const email = z.string({ required_error: 'E-mail é obrigatório.' }).trim().toLowerCase().email('E-mail inválido.').max(255);
const name = z.string({ required_error: 'Nome é obrigatório.' }).trim().min(2, 'Nome deve ter ao menos 2 caracteres.').max(100);
// bcrypt considera apenas os 72 primeiros bytes, por isso o limite máximo
const password = z
  .string({ required_error: 'Senha é obrigatória.' })
  .min(8, 'Senha deve ter ao menos 8 caracteres.')
  .max(72, 'Senha deve ter no máximo 72 caracteres.');
const title = z.string({ required_error: 'Título é obrigatório.' }).trim().min(3, 'Título deve ter ao menos 3 caracteres.').max(150);
const content = z.string({ required_error: 'Conteúdo é obrigatório.' }).trim().min(1, 'Conteúdo não pode ser vazio.').max(20000);
const comment = z.string({ required_error: 'Conteúdo é obrigatório.' }).trim().min(1, 'Comentário não pode ser vazio.').max(2000);
const category = z.string().trim().max(50);

const register = z.object({ name, email, password });

const login = z.object({
  email,
  password: z.string({ required_error: 'Senha é obrigatória.' }).min(1, 'Senha é obrigatória.'),
});

// campos de texto opcionais: aceitam null (ou "") para limpar o valor
const optionalText = (max) =>
  z
    .string()
    .trim()
    .max(max)
    .nullable()
    .optional()
    .transform((v) => (v === '' ? null : v));

const updateProfile = z
  .object({
    name: name.optional(),
    email: email.optional(),
    headline: optionalText(150),
    phone: z
      .string()
      .trim()
      .regex(/^[+0-9 ()-]{6,30}$/, 'Telefone inválido.')
      .nullable()
      .optional(),
    linkedin: optionalText(255),
    instagram: optionalText(100),
    show_phone: z.boolean().optional(),
    show_linkedin: z.boolean().optional(),
    show_instagram: z.boolean().optional(),
  })
  .refine((d) => Object.keys(d).length > 0, { message: 'Informe ao menos um campo para atualizar.' });

const deleteAccount = z.object({ password: z.string({ required_error: 'Senha é obrigatória.' }).min(1, 'Senha é obrigatória.') });

const createPost = z.object({
  title,
  content,
  category: category.optional().transform((v) => (v ? v : undefined)),
});

// multipart envia tudo como texto, por isso removeImage é "true"/"false"; category "" limpa a categoria
const updatePost = z.object({
  title: title.optional(),
  content: content.optional(),
  category: category.optional(),
  removeImage: z.enum(['true', 'false']).optional(),
});

const commentBody = z.object({ content: comment });

const idParam = z.object({ id: z.coerce.number().int().positive('ID inválido.') });

const pagination = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

// listagem de publicações: busca, filtro por categoria e ordenação ("popular" = trending)
const postsQuery = pagination.extend({
  search: z.string().trim().min(1).max(100).optional(),
  category: z.string().trim().min(1).max(50).optional(),
  sort: z.enum(['recent', 'popular']).default('recent'),
});

module.exports = {
  register,
  login,
  updateProfile,
  deleteAccount,
  createPost,
  updatePost,
  commentBody,
  idParam,
  pagination,
  postsQuery,
};
