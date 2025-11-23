import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { PostService } from '../services/post.service';
import { ResponseUtil } from '../utils/response';
import { PaginationUtil } from '../utils/pagination';
import { PostVisibility } from '@prisma/client';

export class PostController {
  private postService: PostService;

  constructor() {
    this.postService = new PostService();
  }

  createPost = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { content, visibility } = req.body;
      const authorId = req.user!.id;

      const post = await this.postService.createPost(
        authorId,
        content,
        visibility || PostVisibility.PUBLIC
      );

      ResponseUtil.created(res, post, 'Post created successfully');
    } catch (error) {
      next(error);
    }
  };

  getPost = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { postId } = req.params;
      const requesterId = req.user?.id;

      const post = await this.postService.getPost(postId, requesterId);

      ResponseUtil.success(res, post, 'Post retrieved successfully');
    } catch (error) {
      next(error);
    }
  };

  getPosts = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { page, limit } = PaginationUtil.getPaginationParams(req);
      const requesterId = req.user?.id;

      const { posts, total } = await this.postService.getPosts(page, limit, requesterId);

      ResponseUtil.paginated(res, posts, page, limit, total, 'Posts retrieved successfully');
    } catch (error) {
      next(error);
    }
  };

  getUserPosts = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userId } = req.params;
      const { page, limit } = PaginationUtil.getPaginationParams(req);
      const requesterId = req.user?.id;

      const { posts, total } = await this.postService.getUserPosts(
        userId,
        page,
        limit,
        requesterId
      );

      ResponseUtil.paginated(res, posts, page, limit, total, 'User posts retrieved successfully');
    } catch (error) {
      next(error);
    }
  };

  updatePost = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { postId } = req.params;
      const { content, visibility } = req.body;
      const userId = req.user!.id;

      const post = await this.postService.updatePost(postId, userId, content, visibility);

      ResponseUtil.success(res, post, 'Post updated successfully');
    } catch (error) {
      next(error);
    }
  };

  deletePost = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { postId } = req.params;
      const userId = req.user!.id;
      const userRole = req.user!.role;

      await this.postService.deletePost(postId, userId, userRole);

      ResponseUtil.success(res, null, 'Post deleted successfully');
    } catch (error) {
      next(error);
    }
  };

  getFeed = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { page, limit } = PaginationUtil.getPaginationParams(req);
      const userId = req.user!.id;

      const posts = await this.postService.getFeed(userId, page, limit);

      ResponseUtil.success(res, posts, 'Feed retrieved successfully');
    } catch (error) {
      next(error);
    }
  };
}
