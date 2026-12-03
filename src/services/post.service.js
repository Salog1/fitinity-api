const AppError = require('../utils/AppError');
const { removeFileByUrl } = require('../utils/helpers');
const postRepo = require('../repositories/post.repository');
const likeRepo = require('../repositories/like.repository');
const userRepo = require('../repositories/user.repository');

async function getOwnedPost(userId, postId) {
  const post = await postRepo.findRaw(postId);
  if (!post) throw new AppError(404, 'Publicação não encontrada.');
  if (post.user_id !== userId) throw new AppError(403, 'Você não tem permissão para alterar esta publicação.');
  return post;
}

async function create(userId, { title, content, category }, file) {
  const id = await postRepo.create({ userId, title, content, category, imageUrl: file && file.publicUrl });
  return postRepo.findDetailed(userId, id);
}

// query: page, limit, search, category, sort. extraFilters: authorId, likedBy
async function list(viewerId, query, extraFilters = {}) {
  const { page, limit, search, category, sort } = query;
  const { items, total } = await postRepo.list(
    viewerId,
    { search, category, sort, ...extraFilters },
    { limit, offset: (page - 1) * limit }
  );
  return { items, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
}

async function listByUser(viewerId, authorId, query) {
  if (!(await userRepo.findById(authorId))) throw new AppError(404, 'Usuário não encontrado.');
  return list(viewerId, query, { authorId });
}

async function get(userId, postId) {
  const post = await postRepo.findDetailed(userId, postId);
  if (!post) throw new AppError(404, 'Publicação não encontrada.');
  return post;
}

async function update(userId, postId, { title, content, category, removeImage }, file) {
  const post = await getOwnedPost(userId, postId);

  if (title === undefined && content === undefined && category === undefined && !file && removeImage !== 'true') {
    throw new AppError(400, 'Informe ao menos um campo: title, content, category, image ou removeImage=true.');
  }

  let imageUrl = post.image_url;
  if (file) imageUrl = file.publicUrl;
  else if (removeImage === 'true') imageUrl = null;

  await postRepo.update(postId, {
    title: title !== undefined ? title : post.title,
    content: content !== undefined ? content : post.content,
    // category "" limpa a categoria
    category: category !== undefined ? category || null : post.category,
    imageUrl,
  });

  // só apaga a imagem antiga depois que o banco foi atualizado
  if (post.image_url && post.image_url !== imageUrl) await removeFileByUrl(post.image_url);

  return postRepo.findDetailed(userId, postId);
}

async function remove(userId, postId) {
  const post = await getOwnedPost(userId, postId);
  await postRepo.remove(postId);
  await removeFileByUrl(post.image_url);
}

async function like(userId, postId) {
  if (!(await postRepo.findRaw(postId))) throw new AppError(404, 'Publicação não encontrada.');
  const created = await likeRepo.add(userId, postId);
  if (!created) throw new AppError(409, 'Você já curtiu esta publicação.');
  return { post_id: postId, liked: true, likes_count: await likeRepo.count(postId) };
}

async function unlike(userId, postId) {
  if (!(await postRepo.findRaw(postId))) throw new AppError(404, 'Publicação não encontrada.');
  const removed = await likeRepo.remove(userId, postId);
  if (!removed) throw new AppError(404, 'Você não curtiu esta publicação.');
  return { post_id: postId, liked: false, likes_count: await likeRepo.count(postId) };
}

module.exports = { create, list, listByUser, get, update, remove, like, unlike };
