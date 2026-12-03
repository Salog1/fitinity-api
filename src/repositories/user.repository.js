const pool = require('../config/database');

// Dados do próprio usuário (nunca inclui password_hash)
const OWN_COLUMNS = `id, name, email, headline, avatar_url, cover_url, phone, linkedin, instagram,
  show_phone, show_linkedin, show_instagram, created_at`;

const UPDATABLE = [
  'name', 'email', 'headline', 'avatar_url', 'cover_url', 'phone', 'linkedin', 'instagram',
  'show_phone', 'show_linkedin', 'show_instagram',
];
const MEDIA_COLUMNS = ['avatar_url', 'cover_url'];

async function findByEmail(email) {
  const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
  return rows[0];
}

// registro completo, com password_hash (uso interno: confirmar senha ao excluir a conta)
async function findAuthById(id) {
  const { rows } = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
  return rows[0];
}

async function findById(id) {
  const { rows } = await pool.query(`SELECT ${OWN_COLUMNS} FROM users WHERE id = $1`, [id]);
  return rows[0];
}

// perfil visto por outras pessoas (a filtragem dos contatos privados é feita no service)
async function findProfileById(id) {
  const { rows } = await pool.query(
    `SELECT ${OWN_COLUMNS}, (SELECT COUNT(*)::int FROM posts p WHERE p.user_id = users.id) AS posts_count
     FROM users WHERE id = $1`,
    [id]
  );
  return rows[0];
}

async function create({ name, email, passwordHash }) {
  const { rows } = await pool.query(
    `INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING ${OWN_COLUMNS}`,
    [name, email, passwordHash]
  );
  return rows[0];
}

// Atualiza apenas os campos permitidos que foram enviados
async function update(id, fields) {
  const keys = Object.keys(fields).filter((k) => UPDATABLE.includes(k));
  if (keys.length === 0) return findById(id);

  const sets = keys.map((k, i) => `${k} = $${i + 1}`).join(', ');
  const values = keys.map((k) => fields[k]);
  const { rows } = await pool.query(
    `UPDATE users SET ${sets} WHERE id = $${keys.length + 1} RETURNING ${OWN_COLUMNS}`,
    [...values, id]
  );
  return rows[0];
}

// column: 'avatar_url' | 'cover_url' (lista fixa, nunca vem do cliente)
async function getMediaUrl(id, column) {
  if (!MEDIA_COLUMNS.includes(column)) throw new Error('Coluna inválida.');
  const { rows } = await pool.query(`SELECT ${column} AS url FROM users WHERE id = $1`, [id]);
  return rows[0] ? rows[0].url : null;
}

async function remove(id) {
  await pool.query('DELETE FROM users WHERE id = $1', [id]);
}

module.exports = { findByEmail, findAuthById, findById, findProfileById, create, update, getMediaUrl, remove };
