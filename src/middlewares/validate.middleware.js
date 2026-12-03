const AppError = require('../utils/AppError');

// validate(schema, 'body' | 'params' | 'query')
module.exports = (schema, source = 'body') => (req, res, next) => {
  const result = schema.safeParse(req[source]);
  if (!result.success) {
    const errors = result.error.issues.map((i) => ({
      field: i.path.join('.'),
      message: i.message,
    }));
    return next(new AppError(400, 'Dados inválidos.', errors));
  }
  req[source] = result.data;
  return next();
};
