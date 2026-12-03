const authService = require('../services/auth.service');
const { asyncHandler, ok } = require('../utils/helpers');

exports.register = asyncHandler(async (req, res) => {
  const user = await authService.register(req.body);
  ok(res, user, 201);
});

exports.login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body);
  ok(res, result);
});
