// Teste de ponta a ponta da demonstração obrigatória (seção 10 do enunciado).
// Requer a API rodando.  Uso: npm run dev (em outro terminal) e depois: node scripts/smoke-test.js
// Opcional: API_URL=http://localhost:3000 node scripts/smoke-test.js

const BASE = process.env.API_URL || 'http://localhost:3000';
const stamp = Date.now();
let passed = 0;
let failed = 0;

function check(label, condition, extra = '') {
  if (condition) {
    passed += 1;
    console.log(`  ✔ ${label}`);
  } else {
    failed += 1;
    console.log(`  ✘ ${label} ${extra}`);
  }
}

async function call(method, path, { token, json, form } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  let body;
  if (json) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(json);
  } else if (form) {
    body = form;
  }
  const res = await fetch(BASE + path, { method, headers, body });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  return { status: res.status, data };
}

// PNG 1x1 válido
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64'
);

function imageForm(field, buffer, filename, type) {
  const form = new FormData();
  form.append(field, new Blob([buffer], { type }), filename);
  return form;
}

(async () => {
  const userA = { name: 'Usuario A', email: `a${stamp}@teste.com`, password: 'senha12345' };
  const userB = { name: 'Usuario B', email: `b${stamp}@teste.com`, password: 'senha12345' };

  console.log('\n1. Cadastro');
  let r = await call('POST', '/api/auth/register', { json: userA });
  check('cadastra usuário (201)', r.status === 201, JSON.stringify(r.data));
  check('resposta não expõe senha', r.data && r.data.data && !('password_hash' in r.data.data));
  r = await call('POST', '/api/auth/register', { json: userA });
  check('e-mail repetido bloqueado (409)', r.status === 409);
  r = await call('POST', '/api/auth/register', { json: { name: 'x', email: 'invalido', password: '1' } });
  check('dados inválidos (400)', r.status === 400);
  await call('POST', '/api/auth/register', { json: userB });

  console.log('\n2. Login');
  r = await call('POST', '/api/auth/login', { json: { email: userA.email, password: userA.password } });
  check('login válido retorna token (200)', r.status === 200 && !!(r.data.data && r.data.data.token));
  const tokenA = r.data.data.token;
  r = await call('POST', '/api/auth/login', { json: { email: userA.email, password: 'errada123' } });
  check('senha errada (401)', r.status === 401);
  r = await call('POST', '/api/auth/login', { json: { email: userB.email, password: userB.password } });
  const tokenB = r.data.data.token;

  console.log('\n3. Rota privada');
  r = await call('GET', '/api/users/me', { token: tokenA });
  check('com token (200)', r.status === 200 && r.data.data.email === userA.email);
  r = await call('GET', '/api/users/me');
  check('sem token (401)', r.status === 401);
  r = await call('GET', '/api/users/me', { token: 'token.invalido.aqui' });
  check('token inválido (401)', r.status === 401);
  r = await call('PATCH', '/api/users/me', {
    token: tokenA,
    json: { headline: 'you are what you eat', phone: '+44 20 1234-5678', instagram: '@usuario_a', show_phone: false },
  });
  check('atualiza perfil (200)', r.status === 200 && r.data.data.headline === 'you are what you eat');
  const idA = r.data.data.id;
  r = await call('PATCH', '/api/users/me', { token: tokenA, json: {} });
  check('atualização vazia rejeitada (400)', r.status === 400);

  console.log('\n4. Upload');
  r = await call('POST', '/api/users/me/avatar', { token: tokenA, form: imageForm('avatar', PNG, 'foto.png', 'image/png') });
  check('imagem válida (200)', r.status === 200 && !!r.data.data.avatar_url, JSON.stringify(r.data));
  const avatarUrl = r.data && r.data.data && r.data.data.avatar_url;
  if (avatarUrl) {
    const img = await fetch(BASE + avatarUrl);
    check('imagem acessível pela URL (200)', img.status === 200);
  }
  r = await call('POST', '/api/users/me/avatar', { token: tokenA, form: imageForm('avatar', Buffer.from('isto nao e imagem'), 'falso.png', 'image/png') });
  check('arquivo falso com extensão .png rejeitado (415)', r.status === 415);
  r = await call('POST', '/api/users/me/avatar', { token: tokenA, form: imageForm('avatar', Buffer.from('texto'), 'doc.txt', 'text/plain') });
  check('tipo não permitido rejeitado (415)', r.status === 415);
  const big = Buffer.concat([PNG, Buffer.alloc(5 * 1024 * 1024)]);
  r = await call('POST', '/api/users/me/avatar', { token: tokenA, form: imageForm('avatar', big, 'grande.png', 'image/png') });
  check('arquivo acima do limite rejeitado (413)', r.status === 413);
  r = await call('DELETE', '/api/users/me/avatar', { token: tokenA });
  check('exclui foto de perfil (204)', r.status === 204);

  console.log('\n5. CRUD de publicação');
  const form = new FormData();
  form.append('title', 'Melhores exercicios para fazer em casa');
  form.append('content', 'Primeiro treino da semana!');
  form.append('category', 'Mobility');
  form.append('image', new Blob([PNG], { type: 'image/png' }), 'treino.png');
  r = await call('POST', '/api/posts', { token: tokenA, form });
  check('cria publicação com imagem (201)', r.status === 201 && !!r.data.data.image_url, JSON.stringify(r.data));
  const postId = r.data.data.id;
  const noTitle = new FormData();
  noTitle.append('content', 'sem titulo');
  r = await call('POST', '/api/posts', { token: tokenA, form: noTitle });
  check('publicação sem título rejeitada (400)', r.status === 400);
  r = await call('GET', '/api/posts', { token: tokenA });
  check('lista publicações (200)', r.status === 200 && Array.isArray(r.data.data) && r.data.data.length > 0);
  r = await call('GET', `/api/posts?search=${encodeURIComponent('exercicios')}&category=mobility`, { token: tokenA });
  check('busca por texto e categoria (200)', r.status === 200 && r.data.data.some((p) => p.id === postId));
  r = await call('GET', '/api/posts?search=termo-que-nao-existe-xyz', { token: tokenA });
  check('busca sem resultado retorna lista vazia', r.status === 200 && r.data.data.length === 0);
  r = await call('GET', '/api/posts?sort=popular', { token: tokenA });
  check('ordenação trending/popular (200)', r.status === 200);
  r = await call('GET', '/api/posts?sort=invalido', { token: tokenA });
  check('parâmetro sort inválido (400)', r.status === 400);
  r = await call('GET', '/api/users/me/posts', { token: tokenA });
  check('meus artigos (200)', r.status === 200 && r.data.data.length === 1);
  r = await call('GET', `/api/posts/${postId}`, { token: tokenA });
  check('consulta publicação (200)', r.status === 200 && r.data.data.id === postId);
  r = await call('GET', '/api/posts/999999', { token: tokenA });
  check('publicação inexistente (404)', r.status === 404);
  const upd = new FormData();
  upd.append('content', 'Treino editado');
  r = await call('PATCH', `/api/posts/${postId}`, { token: tokenA, form: upd });
  check('edita publicação própria (200)', r.status === 200 && r.data.data.content === 'Treino editado');

  console.log('\n6. Autorização');
  const upd2 = new FormData();
  upd2.append('content', 'Tentando editar post alheio');
  r = await call('PATCH', `/api/posts/${postId}`, { token: tokenB, form: upd2 });
  check('editar post de outro usuário bloqueado (403)', r.status === 403);
  r = await call('DELETE', `/api/posts/${postId}`, { token: tokenB });
  check('excluir post de outro usuário bloqueado (403)', r.status === 403);

  console.log('\n7. Curtidas e comentários');
  r = await call('POST', `/api/posts/${postId}/likes`, { token: tokenB });
  check('curtir (201)', r.status === 201 && r.data.data.likes_count === 1);
  r = await call('GET', '/api/users/me/favorites', { token: tokenB });
  check('lista de favoritos contém o artigo curtido (200)', r.status === 200 && r.data.data.some((p) => p.id === postId));
  r = await call('POST', `/api/posts/${postId}/likes`, { token: tokenB });
  check('curtir de novo bloqueado (409)', r.status === 409);
  r = await call('DELETE', `/api/posts/${postId}/likes`, { token: tokenB });
  check('remover curtida (200)', r.status === 200 && r.data.data.likes_count === 0);
  r = await call('POST', `/api/posts/${postId}/comments`, { token: tokenB, json: { content: 'Boa!' } });
  check('comentar (201)', r.status === 201);
  const commentId = r.data.data.id;
  r = await call('GET', `/api/posts/${postId}/comments`, { token: tokenA });
  check('listar comentários (200)', r.status === 200 && r.data.data.length === 1);
  r = await call('PATCH', `/api/comments/${commentId}`, { token: tokenA, json: { content: 'invasor' } });
  check('editar comentário alheio bloqueado (403)', r.status === 403);
  r = await call('PATCH', `/api/comments/${commentId}`, { token: tokenB, json: { content: 'Boa demais!' } });
  check('editar comentário próprio (200)', r.status === 200);
  r = await call('DELETE', `/api/comments/${commentId}`, { token: tokenB });
  check('excluir comentário próprio (204)', r.status === 204);

  console.log('\n8. Perfil de outra pessoa e privacidade');
  r = await call('GET', `/api/users/${idA}`, { token: tokenB });
  check('perfil público (200)', r.status === 200 && r.data.data.posts_count === 1);
  check('telefone privado fica oculto', r.data.data.contacts.phone === null);
  check('instagram visível aparece', r.data.data.contacts.instagram === '@usuario_a');
  r = await call('GET', `/api/users/${idA}/posts`, { token: tokenB });
  check('artigos de outra pessoa (200)', r.status === 200 && r.data.data.length === 1);
  r = await call('GET', '/api/users/999999', { token: tokenB });
  check('perfil inexistente (404)', r.status === 404);

  console.log('\n9. Capa do perfil');
  r = await call('POST', '/api/users/me/cover', { token: tokenA, form: imageForm('cover', PNG, 'capa.png', 'image/png') });
  check('envia capa (200)', r.status === 200 && !!r.data.data.cover_url, JSON.stringify(r.data));
  r = await call('DELETE', '/api/users/me/cover', { token: tokenA });
  check('exclui capa (204)', r.status === 204);

  console.log('\n10. Exclusão');
  r = await call('DELETE', `/api/posts/${postId}`, { token: tokenA });
  check('exclui publicação própria (204)', r.status === 204);
  r = await call('GET', `/api/posts/${postId}`, { token: tokenA });
  check('publicação excluída não existe mais (404)', r.status === 404);
  r = await call('DELETE', '/api/users/me', { token: tokenB, json: { password: 'senhaerrada1' } });
  check('excluir conta com senha errada bloqueado (403)', r.status === 403);
  r = await call('DELETE', '/api/users/me', { token: tokenB, json: { password: userB.password } });
  check('excluir conta ("leave account") (204)', r.status === 204);
  r = await call('GET', '/api/users/me', { token: tokenB });
  check('conta excluída não existe mais (404)', r.status === 404);

  console.log(`\nResultado: ${passed} passaram, ${failed} falharam.\n`);
  process.exit(failed ? 1 : 0);
})().catch((e) => {
  console.error('Erro ao executar os testes (a API está rodando?):', e.message);
  process.exit(1);
});
