const AppError = require('../utils/AppError');
const commentRepo = require('../repositories/comment.repository');
const postRepo = require('../repositories/post.repository');

async function ensurePost(postId) {
  if (!(await postRepo.findRaw(postId))) throw new AppError(404, 'Publicação não encontrada.');
}

async function getOwnedComment(userId, commentId) {
  const comment = await commentRepo.findRaw(commentId);
  if (!comment) throw new AppError(404, 'Comentário não encontrado.');
  if (comment.user_id !== userId) throw new AppError(403, 'Você não tem permissão para alterar este comentário.');
  return comment;
}

async function create(userId, postId, { content }) {
  await ensurePost(postId);
  const id = await commentRepo.create({ userId, postId, content });
  return commentRepo.findDetailed(id);
}

async function listByPost(postId, { page, limit }) {
  await ensurePost(postId);
  const { items, total } = await commentRepo.listByPost(postId, { limit, offset: (page - 1) * limit });
  return { items, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
}

async function update(userId, commentId, { content }) {
  await getOwnedComment(userId, commentId);
  await commentRepo.update(commentId, content);
  return commentRepo.findDetailed(commentId);
}

async function remove(userId, commentId) {
  await getOwnedComment(userId, commentId);
  await commentRepo.remove(commentId);
}

module.exports = { create, listByPost, update, remove };
