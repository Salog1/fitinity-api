const commentService = require('../services/comment.service');
const { asyncHandler, ok } = require('../utils/helpers');

// POST /api/posts/:id/comments
exports.create = asyncHandler(async (req, res) => {
  ok(res, await commentService.create(req.user.id, req.params.id, req.body), 201);
});

// GET /api/posts/:id/comments
exports.listByPost = asyncHandler(async (req, res) => {
  const { items, meta } = await commentService.listByPost(req.params.id, req.query);
  ok(res, items, 200, meta);
});

// PATCH /api/comments/:id
exports.update = asyncHandler(async (req, res) => {
  ok(res, await commentService.update(req.user.id, req.params.id, req.body));
});

// DELETE /api/comments/:id
exports.remove = asyncHandler(async (req, res) => {
  await commentService.remove(req.user.id, req.params.id);
  res.status(204).send();
});
