import { Router } from 'express';
import { ActivityController } from '../controllers/activity.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
const activityController = new ActivityController();

// Routes
router.get('/', authenticate, activityController.getActivityFeed);
router.get('/grouped', authenticate, activityController.getGroupedActivities);

export default router;
