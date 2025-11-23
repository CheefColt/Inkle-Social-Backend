import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { FollowService } from '../services/follow.service';
import { ResponseUtil } from '../utils/response';
import { PaginationUtil } from '../utils/pagination';

export class FollowController {
  private followService: FollowService;

  constructor() {
    this.followService = new FollowService();
  }

  followUser = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userId } = req.params;
      const followerId = req.user!.id;

      const follow = await this.followService.followUser(followerId, userId);

      ResponseUtil.created(res, follow, 'User followed successfully');
    } catch (error) {
      next(error);
    }
  };

  unfollowUser = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userId } = req.params;
      const followerId = req.user!.id;

      const result = await this.followService.unfollowUser(followerId, userId);

      ResponseUtil.success(res, result, 'User unfollowed successfully');
    } catch (error) {
      next(error);
    }
  };

  getFollowers = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userId } = req.params;
      const { page, limit } = PaginationUtil.getPaginationParams(req);
      const requesterId = req.user?.id;

      const { followers, total } = await this.followService.getFollowers(
        userId,
        page,
        limit,
        requesterId
      );

      ResponseUtil.paginated(
        res,
        followers,
        page,
        limit,
        total,
        'Followers retrieved successfully'
      );
    } catch (error) {
      next(error);
    }
  };

  getFollowing = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userId } = req.params;
      const { page, limit } = PaginationUtil.getPaginationParams(req);
      const requesterId = req.user?.id;

      const { following, total } = await this.followService.getFollowing(
        userId,
        page,
        limit,
        requesterId
      );

      ResponseUtil.paginated(
        res,
        following,
        page,
        limit,
        total,
        'Following retrieved successfully'
      );
    } catch (error) {
      next(error);
    }
  };
}
