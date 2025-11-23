import { PostRepository } from '../repositories/post.repository';
import { BlockRepository } from '../repositories/block.repository';
import { ActivityRepository } from '../repositories/activity.repository';
import { NotFoundError, ForbiddenError, BadRequestError } from '../utils/errors';
import { PostVisibility, ActivityType } from '@prisma/client';

export class PostService {
  private postRepository: PostRepository;
  private blockRepository: BlockRepository;
  private activityRepository: ActivityRepository;

  constructor() {
    this.postRepository = new PostRepository();
    this.blockRepository = new BlockRepository();
    this.activityRepository = new ActivityRepository();
  }

  async createPost(authorId: string, content: string, visibility: PostVisibility = PostVisibility.PUBLIC) {
    if (!content || content.trim().length === 0) {
      throw new BadRequestError('Post content cannot be empty');
    }

    if (content.length > 5000) {
      throw new BadRequestError('Post content too long (max 5000 characters)');
    }

    const post = await this.postRepository.create({
      content,
      authorId,
      visibility,
    });

    // Create activity
    await this.activityRepository.create({
      type: ActivityType.POST_CREATED,
      actorId: authorId,
      postId: post.id,
      metadata: { content: content.substring(0, 100) },
    });

    return post;
  }

  async getPost(postId: string, requesterId?: string) {
    const post = await this.postRepository.findById(postId);

    if (!post) {
      throw new NotFoundError('Post not found');
    }

    // Check if requester is blocked by author or has blocked author
    if (requesterId && requesterId !== post.authorId) {
      const isBlocked = await this.blockRepository.isBlocked(requesterId, post.authorId);
      if (isBlocked) {
        throw new NotFoundError('Post not found');
      }
    }

    // Check visibility permissions
    if (post.visibility === PostVisibility.PRIVATE && post.authorId !== requesterId) {
      throw new ForbiddenError('You do not have permission to view this post');
    }

    return post;
  }

  async getPosts(page: number, limit: number, requesterId?: string) {
    const skip = (page - 1) * limit;
    const blockedUserIds = requesterId 
      ? await this.blockRepository.getAllBlockedRelations(requesterId)
      : [];

    const [posts, total] = await Promise.all([
      this.postRepository.findMany(skip, limit),
      this.postRepository.count(),
    ]);

    // Filter posts from blocked users
    const filteredPosts = posts.filter(post => !blockedUserIds.includes(post.authorId));

    return { posts: filteredPosts, total };
  }

  async getUserPosts(userId: string, page: number, limit: number, requesterId?: string) {
    const skip = (page - 1) * limit;

    // Check if requester has blocked or been blocked by the user
    if (requesterId && requesterId !== userId) {
      const isBlocked = await this.blockRepository.isBlocked(requesterId, userId);
      if (isBlocked) {
        return { posts: [], total: 0 };
      }
    }

    const [posts, total] = await Promise.all([
      this.postRepository.findMany(skip, limit, userId),
      this.postRepository.count(userId),
    ]);

    return { posts, total };
  }

  async updatePost(postId: string, userId: string, content: string, visibility?: PostVisibility) {
    const post = await this.postRepository.findById(postId);

    if (!post) {
      throw new NotFoundError('Post not found');
    }

    if (post.authorId !== userId) {
      throw new ForbiddenError('You can only edit your own posts');
    }

    if (!content || content.trim().length === 0) {
      throw new BadRequestError('Post content cannot be empty');
    }

    const updatedPost = await this.postRepository.update(postId, {
      content,
      ...(visibility && { visibility }),
    });

    return updatedPost;
  }

  async deletePost(postId: string, userId: string, userRole: string) {
    const post = await this.postRepository.findById(postId);

    if (!post) {
      throw new NotFoundError('Post not found');
    }

    // Users can delete their own posts, admins and owners can delete any post
    if (post.authorId !== userId && userRole !== 'ADMIN' && userRole !== 'OWNER') {
      throw new ForbiddenError('You do not have permission to delete this post');
    }

    const deletedPost = await this.postRepository.softDelete(
      postId,
      post.authorId !== userId ? userId : undefined
    );

    // Create activity for admin/owner deletions
    if (post.authorId !== userId) {
      await this.activityRepository.create({
        type: ActivityType.POST_DELETED,
        actorId: userId,
        postId: post.id,
        metadata: {
          deletedBy: userRole,
          originalAuthor: post.authorId,
        },
      });
    }

    return deletedPost;
  }

  async getFeed(userId: string, page: number, limit: number) {
    const skip = (page - 1) * limit;
    const blockedUserIds = await this.blockRepository.getAllBlockedRelations(userId);

    const posts = await this.postRepository.getFeedPosts(userId, skip, limit, blockedUserIds);

    return posts;
  }
}
