import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { LikeService } from '../services/like.service';
import { ResponseUtil } from '../utils/response';
import { PaginationUtil } from '../utils/pagination';

export class LikeController {
  private likeService: LikeService;

  constructor() {
    this.likeService = new LikeService();
  }

  likePost = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { postId } = req.params;
      const userId = req.user!.id;

      const result = await this.likeService.likePost(userId, postId);

      ResponseUtil.created(res, result, 'Post liked successfully');
    } catch (error) {
      next(error);
    }
  };

  unlikePost = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { postId } = req.params;
      const userId = req.user!.id;

      const result = await this.likeService.unlikePost(userId, postId);

      ResponseUtil.success(res, result, 'Post unliked successfully');
    } catch (error) {
      next(error);
    }
  };

  getPostLikes = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { postId } = req.params;

      const result = await this.likeService.getPostLikes(postId);

      ResponseUtil.success(res, result, 'Post likes retrieved successfully');
    } catch (error) {
      next(error);
    }
  };

  getUserLikes = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userId } = req.params;
      const { page, limit } = PaginationUtil.getPaginationParams(req);

      const likes = await this.likeService.getUserLikes(userId, page, limit);

      ResponseUtil.success(res, likes, 'User likes retrieved successfully');
    } catch (error) {
      next(error);
    }
  };
}
