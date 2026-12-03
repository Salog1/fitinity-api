const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const AppError = require('../utils/AppError');
const { UPLOAD_ROOT, MAX_FILE_SIZE, ALLOWED_TYPES } = require('../config/upload');

// Confere os primeiros bytes do arquivo (assinatura real), pois o MIME enviado pelo cliente pode ser falso
function hasValidSignature(buf, mimetype) {
  if (mimetype === 'image/jpeg') return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  if (mimetype === 'image/png') {
    return buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  }
  if (mimetype === 'image/webp') {
    return buf.subarray(0, 4).toString() === 'RIFF' && buf.subarray(8, 12).toString() === 'WEBP';
  }
  return false;
}

/**
 * uploadImage(field, folder): recebe 1 imagem opcional no campo `field`
 * e grava em uploads/<folder>/. Define req.file.publicUrl com a URL de acesso.
 */
function uploadImage(field, folder) {
  const dest = path.join(UPLOAD_ROOT, folder);
  fs.mkdirSync(dest, { recursive: true });

  const upload = multer({
    storage: multer.diskStorage({
      destination: dest,
      // nome aleatório + extensão derivada do MIME (nunca usa o nome enviado pelo cliente)
      filename: (req, file, cb) => cb(null, crypto.randomUUID() + ALLOWED_TYPES[file.mimetype]),
    }),
    limits: { fileSize: MAX_FILE_SIZE, files: 1 },
    fileFilter: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const validExt = ['.jpg', '.jpeg', '.png', '.webp'].includes(ext);
      if (!ALLOWED_TYPES[file.mimetype] || !validExt) {
        return cb(new AppError(415, 'Tipo de arquivo não permitido. Envie uma imagem JPG, PNG ou WEBP.'));
      }
      return cb(null, true);
    },
  }).single(field);

  return (req, res, next) => {
    upload(req, res, async (err) => {
      if (err) return next(err);
      if (!req.file) return next();

      try {
        const fd = await fs.promises.open(req.file.path, 'r');
        const buf = Buffer.alloc(12);
        await fd.read(buf, 0, 12, 0);
        await fd.close();

        if (!hasValidSignature(buf, req.file.mimetype)) {
          await fs.promises.unlink(req.file.path).catch(() => {});
          req.file = undefined;
          return next(new AppError(415, 'O conteúdo do arquivo não corresponde a uma imagem válida.'));
        }
        req.file.publicUrl = `/uploads/${folder}/${req.file.filename}`;
        return next();
      } catch (e) {
        return next(e);
      }
    });
  };
}

module.exports = { uploadImage };
