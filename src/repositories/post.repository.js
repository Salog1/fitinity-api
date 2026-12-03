const pool = require('../config/database');

// $1 = id do usuário logado (para calcular liked_by_me)
const BASE_SELECT = `
  SELECT p.id, p.title, p.content, p.category, p.image_url, p.created_at, p.updated_at,
         json_build_object('id', u.id, 'name', u.name, 'avatar_url', u.avatar_url) AS author,
         (SELECT COUNT(*)::int FROM likes l WHERE l.post_id = p.id) AS likes_count,
         (SELECT COUNT(*)::int FROM comments c WHERE c.post_id = p.id) AS comments_count,
         EXISTS (SELECT 1 FROM likes l WHERE l.post_id = p.id AND l.user_id = $1) AS liked_by_me
  FROM posts p
  JOIN users u ON u.id = p.user_id`;

// escapa % e _ para que a busca trate o texto digitado literalmente
const escapeLike = (s) => s.replace(/[\\%_]/g, '\\$&');

// Monta o WHERE dinâmico; os parâmetros começam em $<start>
function buildWhere({ authorId, category, search, likedBy }, start) {
  const clauses = [];
  const params = [];
  const add = (value) => {
    params.push(value);
    return `$${start + params.length - 1}`;
  };

  if (authorId) clauses.push(`p.user_id = ${add(authorId)}`);
  if (category) clauses.push(`LOWER(p.category) = LOWER(${add(category)})`);
  if (search) {
    const ph = add(`%${escapeLike(search)}%`);
    clauses.push(`(p.title ILIKE ${ph} OR p.content ILIKE ${ph})`);
  }
  if (likedBy) {
    clauses.push(`EXISTS (SELECT 1 FROM likes fl WHERE fl.post_id = p.id AND fl.user_id = ${add(likedBy)})`);
  }
  return { sql: clauses.length ? ` WHERE ${clauses.join(' AND ')}` : '', params };
}

/**
 * filters: authorId, category, search, likedBy (favoritos), sort ('recent' | 'popular')
 */
async function list(viewerId, filters, { limit, offset }) {
  const where = buildWhere(filters, 2);
  const order =
    filters.sort === 'popular'
      ? 'likes_count DESC, p.created_at DESC, p.id DESC'
      : 'p.created_at DESC, p.id DESC';
  const n = where.params.length + 2;

  const { rows } = await pool.query(
    `${BASE_SELECT}${where.sql} ORDER BY ${order} LIMIT $${n} OFFSET $${n + 1}`,
    [viewerId, ...where.params, limit, offset]
  );

  const countWhere = buildWhere(filters, 1);
  const { rows: count } = await pool.query(
    `SELECT COUNT(*)::int AS total FROM posts p${countWhere.sql}`,
    countWhere.params
  );
  return { items: rows, total: count[0].total };
}

async function findDetailed(viewerId, id) {
  const { rows } = await pool.query(`${BASE_SELECT} WHERE p.id = $2`, [viewerId, id]);
  return rows[0];
}

// registro cru (usado para checar existência e dono)
async function findRaw(id) {
  const { rows } = await pool.query('SELECT * FROM posts WHERE id = $1', [id]);
  return rows[0];
}

async function create({ userId, title, content, category, imageUrl }) {
  const { rows } = await pool.query(
    'INSERT INTO posts (user_id, title, content, category, image_url) VALUES ($1, $2, $3, $4, $5) RETURNING id',
    [userId, title, content, category || null, imageUrl || null]
  );
  return rows[0].id;
}

async function update(id, { title, content, category, imageUrl }) {
  await pool.query(
    'UPDATE posts SET title = $1, content = $2, category = $3, image_url = $4, updated_at = NOW() WHERE id = $5',
    [title, content, category, imageUrl, id]
  );
}

async function remove(id) {
  await pool.query('DELETE FROM posts WHERE id = $1', [id]);
}

// URLs das imagens de todos os posts de um usuário (para limpar o disco ao excluir a conta)
async function imageUrlsByUser(userId) {
  const { rows } = await pool.query('SELECT image_url FROM posts WHERE user_id = $1 AND image_url IS NOT NULL', [userId]);
  return rows.map((r) => r.image_url);
}

module.exports = { list, findDetailed, findRaw, create, update, remove, imageUrlsByUser };
