const fs = require('fs');
const path = require('path');
const { UPLOAD_ROOT } = require('../config/upload');

// Envolve handlers async para que erros cheguem ao middleware de erro
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// Padrão de resposta de sucesso: { success: true, data, meta? }
function ok(res, data, status = 200, meta) {
  const body = { success: true, data };
  if (meta) body.meta = meta;
  return res.status(status).json(body);
}

// Converte "/uploads/avatars/x.jpg" no caminho físico, garantindo que fica dentro da pasta de uploads
function urlToPath(url) {
  if (!url || !url.startsWith('/uploads/')) return null;
  const full = path.resolve(UPLOAD_ROOT, url.slice('/uploads/'.length));
  return full.startsWith(UPLOAD_ROOT + path.sep) ? full : null;
}

async function removeFileByUrl(url) {
  const full = urlToPath(url);
  if (!full) return;
  await fs.promises.unlink(full).catch(() => {});
}

module.exports = { asyncHandler, ok, removeFileByUrl };
