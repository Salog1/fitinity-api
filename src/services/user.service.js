const bcrypt = require('bcrypt');
const AppError = require('../utils/AppError');
const { removeFileByUrl } = require('../utils/helpers');
const userRepo = require('../repositories/user.repository');
const postRepo = require('../repositories/post.repository');

const MEDIA = {
  avatar: { column: 'avatar_url', emptyMessage: 'Usuário não possui foto de perfil.' },
  cover: { column: 'cover_url', emptyMessage: 'Usuário não possui imagem de capa.' },
};

async function getMe(userId) {
  const user = await userRepo.findById(userId);
  if (!user) throw new AppError(404, 'Usuário não encontrado.');
  return user;
}

// Perfil visto por outras pessoas (tela "Profile_connect"): contatos marcados como privados não são enviados
async function getPublicProfile(userId) {
  const u = await userRepo.findProfileById(userId);
  if (!u) throw new AppError(404, 'Usuário não encontrado.');
  return {
    id: u.id,
    name: u.name,
    headline: u.headline,
    avatar_url: u.avatar_url,
    cover_url: u.cover_url,
    posts_count: u.posts_count,
    created_at: u.created_at,
    contacts: {
      email: u.email,
      phone: u.show_phone ? u.phone : null,
      linkedin: u.show_linkedin ? u.linkedin : null,
      instagram: u.show_instagram ? u.instagram : null,
    },
  };
}

async function updateMe(userId, data) {
  if (data.email) {
    const other = await userRepo.findByEmail(data.email);
    if (other && other.id !== userId) throw new AppError(409, 'E-mail já cadastrado.');
  }
  const user = await userRepo.update(userId, data);
  if (!user) throw new AppError(404, 'Usuário não encontrado.');
  return user;
}

// kind: 'avatar' | 'cover'. Salva a nova imagem e remove a anterior do disco
async function setMedia(userId, kind, newUrl) {
  const { column } = MEDIA[kind];
  const oldUrl = await userRepo.getMediaUrl(userId, column);
  const user = await userRepo.update(userId, { [column]: newUrl });
  if (!user) throw new AppError(404, 'Usuário não encontrado.');
  await removeFileByUrl(oldUrl);
  return user;
}

async function deleteMedia(userId, kind) {
  const { column, emptyMessage } = MEDIA[kind];
  const oldUrl = await userRepo.getMediaUrl(userId, column);
  if (!oldUrl) throw new AppError(404, emptyMessage);
  await userRepo.update(userId, { [column]: null });
  await removeFileByUrl(oldUrl);
}

// "leave account": exige a senha, apaga o usuário (publicações, curtidas e comentários saem em cascata) e as imagens
async function deleteAccount(userId, password) {
  const user = await userRepo.findAuthById(userId);
  if (!user) throw new AppError(404, 'Usuário não encontrado.');
  if (!(await bcrypt.compare(password, user.password_hash))) throw new AppError(403, 'Senha incorreta.');

  const postImages = await postRepo.imageUrlsByUser(userId);
  await userRepo.remove(userId);

  await Promise.all([user.avatar_url, user.cover_url, ...postImages].map((url) => removeFileByUrl(url)));
}

module.exports = { getMe, getPublicProfile, updateMe, setMedia, deleteMedia, deleteAccount };
