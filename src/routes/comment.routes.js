const router = require('express').Router();
const controller = require('../controllers/comment.controller');
const auth = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const schemas = require('../utils/schemas');

const validId = validate(schemas.idParam, 'params');

router.use(auth);

router.patch('/:id', validId, validate(schemas.commentBody), controller.update);
router.delete('/:id', validId, controller.remove);

module.exports = router;
