const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');

// Valida o token JWT enviado em "Authorization: Bearer <token>"
module.exports = function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return next(new AppError(401, 'Token de autenticação não informado.'));
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: Number(payload.sub) };
    return next();
  } catch (err) {
    const msg = err.name === 'TokenExpiredError' ? 'Token expirado.' : 'Token inválido.';
    return next(new AppError(401, msg));
  }
};
