const path = require('path');

const UPLOAD_ROOT = path.resolve(process.env.UPLOAD_DIR || 'uploads');
const MAX_FILE_SIZE = Number(process.env.MAX_FILE_SIZE_MB || 2) * 1024 * 1024;

// Tipos aceitos: MIME -> extensão gravada em disco
const ALLOWED_TYPES = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

module.exports = { UPLOAD_ROOT, MAX_FILE_SIZE, ALLOWED_TYPES };
