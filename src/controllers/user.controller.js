const userService = require('../services/user.service');
const AppError = require('../utils/AppError');
const { asyncHandler, ok } = require('../utils/helpers');

exports.getMe = asyncHandler(async (req, res) => {
  ok(res, await userService.getMe(req.user.id));
});

exports.getProfile = asyncHandler(async (req, res) => {
  ok(res, await userService.getPublicProfile(req.params.id));
});

exports.updateMe = asyncHandler(async (req, res) => {
  ok(res, await userService.updateMe(req.user.id, req.body));
});

exports.deleteMe = asyncHandler(async (req, res) => {
  await userService.deleteAccount(req.user.id, req.body.password);
  res.status(204).send();
});

// fábricas para avatar e capa (mesma lógica, campo/coluna diferentes)
exports.uploadMedia = (kind) =>
  asyncHandler(async (req, res) => {
    if (!req.file) throw new AppError(400, `Envie uma imagem no campo "${kind}" (multipart/form-data).`);
    ok(res, await userService.setMedia(req.user.id, kind, req.file.publicUrl));
  });

exports.deleteMedia = (kind) =>
  asyncHandler(async (req, res) => {
    await userService.deleteMedia(req.user.id, kind);
    res.status(204).send();
  });
