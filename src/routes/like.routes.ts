import { Router } from 'express';
import { LikeController } from '../controllers/like.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
const likeController = new LikeController();

// Routes
router.post('/:postId', authenticate, likeController.likePost);
router.delete('/:postId', authenticate, likeController.unlikePost);
router.get('/:postId', authenticate, likeController.getPostLikes);
router.get('/user/:userId', authenticate, likeController.getUserLikes);

export default router;
