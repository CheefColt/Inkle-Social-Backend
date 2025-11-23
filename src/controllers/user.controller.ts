import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { UserService } from '../services/user.service';
import { ResponseUtil } from '../utils/response';
import { PaginationUtil } from '../utils/pagination';

export class UserController {
  private userService: UserService;

  constructor() {
    this.userService = new UserService();
  }

  getCurrentUserProfile = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user!.id;
      const user = await this.userService.getUserProfile(userId, userId);
      ResponseUtil.success(res, user, 'User profile retrieved successfully');
    } catch (error) {
      next(error);
    }
  };

  getUserProfile = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userId } = req.params;
      const requesterId = req.user?.id;

      const user = await this.userService.getUserProfile(userId, requesterId);

      ResponseUtil.success(res, user, 'User profile retrieved successfully');
    } catch (error) {
      next(error);
    }
  };

  updateProfile = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user!.id;
      const { firstName, lastName, bio, avatar } = req.body;

      const user = await this.userService.updateProfile(userId, {
        firstName,
        lastName,
        bio,
        avatar,
      });

      ResponseUtil.success(res, user, 'Profile updated successfully');
    } catch (error) {
      next(error);
    }
  };

  getAllUsers = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { page, limit } = PaginationUtil.getPaginationParams(req);
      const requesterId = req.user?.id;

      const { users, total } = await this.userService.getAllUsers(page, limit, requesterId);

      ResponseUtil.paginated(res, users, page, limit, total, 'Users retrieved successfully');
    } catch (error) {
      next(error);
    }
  };

  searchUsers = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { q: query } = req.query;
      const { page, limit } = PaginationUtil.getPaginationParams(req);
      const requesterId = req.user?.id;

      if (!query || typeof query !== 'string') {
        ResponseUtil.error(res, 'Search query is required', 400);
        return;
      }

      const users = await this.userService.searchUsers(query, page, limit, requesterId);

      ResponseUtil.success(res, users, 'Search results retrieved successfully');
    } catch (error) {
      next(error);
    }
  };
}
