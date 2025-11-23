import { Router } from 'express';
import { body } from 'express-validator';
import { PostController } from '../controllers/post.controller';
import { authenticate, optionalAuth } from '../middleware/auth';
import { validate } from '../middleware/validator';

const router = Router();
const postController = new PostController();

// Validation rules
const createPostValidation = [
  body('content')
    .notEmpty()
    .withMessage('Post content is required')
    .isLength({ max: 5000 })
    .withMessage('Post content too long (max 5000 characters)'),
  body('visibility')
    .optional()
    .isIn(['PUBLIC', 'FOLLOWERS_ONLY', 'PRIVATE'])
    .withMessage('Invalid visibility value'),
];

const updatePostValidation = [
  body('content')
    .optional()
    .notEmpty()
    .withMessage('Post content cannot be empty')
    .isLength({ max: 5000 })
    .withMessage('Post content too long (max 5000 characters)'),
  body('visibility')
    .optional()
    .isIn(['PUBLIC', 'FOLLOWERS_ONLY', 'PRIVATE'])
    .withMessage('Invalid visibility value'),
];

// Routes
router.post('/', authenticate, validate(createPostValidation), postController.createPost);
router.get('/', optionalAuth, postController.getPosts);
router.get('/feed', authenticate, postController.getFeed);
router.get('/:postId', optionalAuth, postController.getPost);
router.get('/user/:userId', optionalAuth, postController.getUserPosts);
router.put('/:postId', authenticate, validate(updatePostValidation), postController.updatePost);
router.delete('/:postId', authenticate, postController.deletePost);

export default router;
