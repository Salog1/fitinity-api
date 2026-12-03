const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');
const userRepo = require('../repositories/user.repository');

const SALT_ROUNDS = 10;

async function register({ name, email, password }) {
  const existing = await userRepo.findByEmail(email);
  if (existing) throw new AppError(409, 'E-mail já cadastrado.');

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  // se duas requisições simultâneas passarem pela checagem acima, o UNIQUE do banco (erro 23505) devolve 409
  return userRepo.create({ name, email, passwordHash });
}

async function login({ email, password }) {
  const user = await userRepo.findByEmail(email);
  const valid = user && (await bcrypt.compare(password, user.password_hash));
  // mensagem genérica: não revela se o e-mail existe
  if (!valid) throw new AppError(401, 'E-mail ou senha inválidos.');

  const token = jwt.sign({ sub: String(user.id) }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });

  return {
    token,
    user: { id: user.id, name: user.name, email: user.email, headline: user.headline, avatar_url: user.avatar_url },
  };
}

module.exports = { register, login };
