// Cria as tabelas executando database/schema.sql.  Uso: npm run db:init
const fs = require('fs');
const path = require('path');
const pool = require('./database');

(async () => {
  try {
    const sql = fs.readFileSync(path.join(__dirname, '../../database/schema.sql'), 'utf8');
    await pool.query(sql);
    console.log('Tabelas criadas/verificadas com sucesso.');
  } catch (err) {
    console.error('Erro ao criar tabelas:', err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
})();
