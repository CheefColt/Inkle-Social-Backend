import { Router } from 'express';
import { FollowController } from '../controllers/follow.controller';
import { authenticate, optionalAuth } from '../middleware/auth';

const router = Router();
const followController = new FollowController();

// Routes
router.post('/:userId', authenticate, followController.followUser);
router.delete('/:userId', authenticate, followController.unfollowUser);
router.get('/:userId/followers', optionalAuth, followController.getFollowers);
router.get('/:userId/following', optionalAuth, followController.getFollowing);

export default router;
