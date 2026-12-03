const postService = require('../services/post.service');
const { asyncHandler, ok } = require('../utils/helpers');

exports.create = asyncHandler(async (req, res) => {
  ok(res, await postService.create(req.user.id, req.body, req.file), 201);
});

// GET /api/posts?search=&category=&sort=recent|popular
exports.list = asyncHandler(async (req, res) => {
  const { items, meta } = await postService.list(req.user.id, req.query);
  ok(res, items, 200, meta);
});

// GET /api/users/me/posts  (aba "My articles")
exports.listMine = asyncHandler(async (req, res) => {
  const { items, meta } = await postService.list(req.user.id, req.query, { authorId: req.user.id });
  ok(res, items, 200, meta);
});

// GET /api/users/:id/posts  (aba "Articles" do perfil de outra pessoa)
exports.listByUser = asyncHandler(async (req, res) => {
  const { items, meta } = await postService.listByUser(req.user.id, req.params.id, req.query);
  ok(res, items, 200, meta);
});

// GET /api/users/me/favorites  (aba "Favorites": publicações que curti)
exports.listFavorites = asyncHandler(async (req, res) => {
  const { items, meta } = await postService.list(req.user.id, req.query, { likedBy: req.user.id });
  ok(res, items, 200, meta);
});

exports.get = asyncHandler(async (req, res) => {
  ok(res, await postService.get(req.user.id, req.params.id));
});

exports.update = asyncHandler(async (req, res) => {
  ok(res, await postService.update(req.user.id, req.params.id, req.body, req.file));
});

exports.remove = asyncHandler(async (req, res) => {
  await postService.remove(req.user.id, req.params.id);
  res.status(204).send();
});

exports.like = asyncHandler(async (req, res) => {
  ok(res, await postService.like(req.user.id, req.params.id), 201);
});

exports.unlike = asyncHandler(async (req, res) => {
  ok(res, await postService.unlike(req.user.id, req.params.id));
});
