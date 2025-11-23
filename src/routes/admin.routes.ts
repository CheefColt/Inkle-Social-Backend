import { Router } from 'express';
import { body } from 'express-validator';
import { AdminController } from '../controllers/admin.controller';
import { authenticate } from '../middleware/auth';
import { isAdmin } from '../middleware/authorize';
import { validate } from '../middleware/validator';

const router = Router();
const adminController = new AdminController();

// Validation rules
const reasonValidation = [
  body('reason').optional().isLength({ max: 500 }).withMessage('Reason too long'),
];

// All admin routes require authentication and admin role
router.use(authenticate, isAdmin);

// Routes
router.delete('/users/:userId', validate(reasonValidation), adminController.deleteUser);
router.delete('/posts/:postId', validate(reasonValidation), adminController.deletePost);
router.delete('/likes/:userId/:postId', validate(reasonValidation), adminController.deleteLike);
router.get('/actions', adminController.getAdminActions);
router.get('/my-actions', adminController.getMyActions);
router.get('/stats', adminController.getSystemStats);

export default router;
