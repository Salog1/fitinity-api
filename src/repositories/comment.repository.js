const pool = require('../config/database');

const SELECT_WITH_AUTHOR = `
  SELECT c.id, c.post_id, c.content, c.created_at, c.updated_at,
         json_build_object('id', u.id, 'name', u.name, 'avatar_url', u.avatar_url) AS author
  FROM comments c
  JOIN users u ON u.id = c.user_id`;

async function listByPost(postId, { limit, offset }) {
  const { rows } = await pool.query(
    `${SELECT_WITH_AUTHOR} WHERE c.post_id = $1 ORDER BY c.created_at ASC, c.id ASC LIMIT $2 OFFSET $3`,
    [postId, limit, offset]
  );
  const { rows: count } = await pool.query('SELECT COUNT(*)::int AS total FROM comments WHERE post_id = $1', [postId]);
  return { items: rows, total: count[0].total };
}

async function findDetailed(id) {
  const { rows } = await pool.query(`${SELECT_WITH_AUTHOR} WHERE c.id = $1`, [id]);
  return rows[0];
}

async function findRaw(id) {
  const { rows } = await pool.query('SELECT * FROM comments WHERE id = $1', [id]);
  return rows[0];
}

async function create({ userId, postId, content }) {
  const { rows } = await pool.query(
    'INSERT INTO comments (user_id, post_id, content) VALUES ($1, $2, $3) RETURNING id',
    [userId, postId, content]
  );
  return rows[0].id;
}

async function update(id, content) {
  await pool.query('UPDATE comments SET content = $1, updated_at = NOW() WHERE id = $2', [content, id]);
}

async function remove(id) {
  await pool.query('DELETE FROM comments WHERE id = $1', [id]);
}

module.exports = { listByPost, findDetailed, findRaw, create, update, remove };
