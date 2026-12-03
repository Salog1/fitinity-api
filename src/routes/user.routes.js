const router = require('express').Router();
const userController = require('../controllers/user.controller');
const postController = require('../controllers/post.controller');
const auth = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const { uploadImage } = require('../middlewares/upload.middleware');
const schemas = require('../utils/schemas');

const validId = validate(schemas.idParam, 'params');
const postsQuery = validate(schemas.postsQuery, 'query');

router.use(auth);

// Meu perfil (as rotas /me vêm antes de /:id)
router.get('/me', userController.getMe);
router.patch('/me', validate(schemas.updateProfile), userController.updateMe);
router.delete('/me', validate(schemas.deleteAccount), userController.deleteMe);

router.post('/me/avatar', uploadImage('avatar', 'avatars'), userController.uploadMedia('avatar'));
router.delete('/me/avatar', userController.deleteMedia('avatar'));
router.post('/me/cover', uploadImage('cover', 'covers'), userController.uploadMedia('cover'));
router.delete('/me/cover', userController.deleteMedia('cover'));

router.get('/me/posts', postsQuery, postController.listMine);
router.get('/me/favorites', postsQuery, postController.listFavorites);

// Perfil de outra pessoa
router.get('/:id', validId, userController.getProfile);
router.get('/:id/posts', validId, postsQuery, postController.listByUser);

module.exports = router;
