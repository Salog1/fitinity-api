const router = require('express').Router();
const postController = require('../controllers/post.controller');
const commentController = require('../controllers/comment.controller');
const auth = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const { uploadImage } = require('../middlewares/upload.middleware');
const schemas = require('../utils/schemas');

const validId = validate(schemas.idParam, 'params');
const postImage = uploadImage('image', 'posts');

router.use(auth);

// Publicações (busca: ?search=&category=&sort=popular)
router.post('/', postImage, validate(schemas.createPost), postController.create);
router.get('/', validate(schemas.postsQuery, 'query'), postController.list);
router.get('/:id', validId, postController.get);
router.patch('/:id', validId, postImage, validate(schemas.updatePost), postController.update);
router.delete('/:id', validId, postController.remove);

// Curtidas (coração / favoritos)
router.post('/:id/likes', validId, postController.like);
router.delete('/:id/likes', validId, postController.unlike);

// Comentários da publicação
router.post('/:id/comments', validId, validate(schemas.commentBody), commentController.create);
router.get('/:id/comments', validId, validate(schemas.pagination, 'query'), commentController.listByPost);

module.exports = router;
