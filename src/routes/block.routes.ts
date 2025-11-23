import { Router } from 'express';
import { BlockController } from '../controllers/block.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
const blockController = new BlockController();

// Routes
router.post('/:userId', authenticate, blockController.blockUser);
router.delete('/:userId', authenticate, blockController.unblockUser);
router.get('/', authenticate, blockController.getBlockedUsers);

export default router;
