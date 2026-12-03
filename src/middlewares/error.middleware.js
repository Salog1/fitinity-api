const fs = require('fs');
const multer = require('multer');
const { MAX_FILE_SIZE } = require('../config/upload');

function notFound(req, res) {
  res.status(404).json({ success: false, message: `Rota não encontrada: ${req.method} ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // se a requisição falhou depois do upload, apaga o arquivo recém-gravado
  if (req.file && req.file.path) fs.promises.unlink(req.file.path).catch(() => {});

  let status = 500;
  let message = 'Erro interno do servidor.';
  let errors;

  if (err.isAppError) {
    status = err.status;
    message = err.message;
    errors = err.errors;
  } else if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      status = 413;
      message = `Arquivo acima do limite de ${MAX_FILE_SIZE / 1024 / 1024} MB.`;
    } else if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      status = 400;
      message = `Campo de arquivo inesperado: "${err.field}".`;
    } else {
      status = 400;
      message = `Erro no upload: ${err.message}`;
    }
  } else if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'JSON inválido no corpo da requisição.';
  } else if (err.code === '23505') {
    status = 409;
    message = 'Registro já existe.';
  } else if (err.code === '23503') {
    status = 404;
    message = 'Recurso relacionado não encontrado.';
  } else {
    console.error(err);
  }

  const body = { success: false, message };
  if (errors) body.errors = errors;
  res.status(status).json(body);
}

module.exports = { notFound, errorHandler };
