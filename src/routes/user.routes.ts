import { Router } from 'express';
import { body, query } from 'express-validator';
import { UserController } from '../controllers/user.controller';
import { authenticate, optionalAuth } from '../middleware/auth';
import { validate } from '../middleware/validator';

const router = Router();
const userController = new UserController();

// Validation rules
const updateProfileValidation = [
  body('firstName').optional().isLength({ max: 50 }).withMessage('First name too long'),
  body('lastName').optional().isLength({ max: 50 }).withMessage('Last name too long'),
  body('bio').optional().isLength({ max: 500 }).withMessage('Bio too long'),
  body('avatar').optional().isURL().withMessage('Avatar must be a valid URL'),
];

const searchValidation = [
  query('q').notEmpty().withMessage('Search query is required'),
];

// Routes
router.get('/', optionalAuth, userController.getAllUsers);
router.get('/me', authenticate, userController.getCurrentUserProfile);
router.get('/search', optionalAuth, validate(searchValidation), userController.searchUsers);
router.get('/:userId', optionalAuth, userController.getUserProfile);
router.put('/profile', authenticate, validate(updateProfileValidation), userController.updateProfile);

export default router;
