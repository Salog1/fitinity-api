const pool = require('../config/database');

// retorna true se a curtida foi criada, false se já existia
async function add(userId, postId) {
  const { rowCount } = await pool.query(
    'INSERT INTO likes (user_id, post_id) VALUES ($1, $2) ON CONFLICT (user_id, post_id) DO NOTHING',
    [userId, postId]
  );
  return rowCount > 0;
}

// retorna true se a curtida existia e foi removida
async function remove(userId, postId) {
  const { rowCount } = await pool.query('DELETE FROM likes WHERE user_id = $1 AND post_id = $2', [userId, postId]);
  return rowCount > 0;
}

async function count(postId) {
  const { rows } = await pool.query('SELECT COUNT(*)::int AS total FROM likes WHERE post_id = $1', [postId]);
  return rows[0].total;
}

module.exports = { add, remove, count };
