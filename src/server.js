require('dotenv').config();

const fs = require('fs');
const path = require('path');

// falha rápido se faltar configuração essencial
const required = ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME', 'JWT_SECRET'];
const missing = required.filter((k) => !process.env[k]);
if (missing.length) {
  console.error(`Variáveis de ambiente ausentes: ${missing.join(', ')}. Copie .env.example para .env e preencha.`);
  process.exit(1);
}

const app = require('./app');
const pool = require('./config/database');
const { UPLOAD_ROOT } = require('./config/upload');

for (const dir of ['avatars', 'posts']) fs.mkdirSync(path.join(UPLOAD_ROOT, dir), { recursive: true });

const port = Number(process.env.PORT || 3000);

pool
  .query('SELECT 1')
  .then(() => {
    app.listen(port, () => {
      console.log(`API rodando em http://localhost:${port}`);
      console.log(`Documentação: http://localhost:${port}/api/docs`);
    });
  })
  .catch((err) => {
    console.error('Não foi possível conectar ao banco de dados:', err.message);
    process.exit(1);
  });
