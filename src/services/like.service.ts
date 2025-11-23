import { LikeRepository } from '../repositories/like.repository';
import { PostRepository } from '../repositories/post.repository';
import { BlockRepository } from '../repositories/block.repository';
import { ActivityRepository } from '../repositories/activity.repository';
import { NotFoundError, ConflictError, ForbiddenError } from '../utils/errors';
import { ActivityType } from '@prisma/client';

export class LikeService {
  private likeRepository: LikeRepository;
  private postRepository: PostRepository;
  private blockRepository: BlockRepository;
  private activityRepository: ActivityRepository;

  constructor() {
    this.likeRepository = new LikeRepository();
    this.postRepository = new PostRepository();
    this.blockRepository = new BlockRepository();
    this.activityRepository = new ActivityRepository();
  }

  async likePost(userId: string, postId: string) {
    // Check if post exists
    const post = await this.postRepository.findById(postId);
    if (!post) {
      throw new NotFoundError('Post not found');
    }

    // Check if blocked
    const isBlocked = await this.blockRepository.isBlocked(userId, post.authorId);
    if (isBlocked) {
      throw new ForbiddenError('Cannot like this post');
    }

    // Check if already liked
    const existingLike = await this.likeRepository.findOne(userId, postId);
    if (existingLike) {
      throw new ConflictError('Post already liked');
    }

    // Create like
    const like = await this.likeRepository.create(userId, postId);

    // Create activity
    await this.activityRepository.create({
      type: ActivityType.POST_LIKED,
      actorId: userId,
      postId: postId,
      likeId: like.id,
      metadata: {
        postAuthor: post.authorId,
        postContent: post.content.substring(0, 100),
      },
    });

    // Get updated like count
    const likeCount = await this.likeRepository.countByPostId(postId);

    return { like, likeCount };
  }

  async unlikePost(userId: string, postId: string) {
    // Check if post exists
    const post = await this.postRepository.findById(postId);
    if (!post) {
      throw new NotFoundError('Post not found');
    }

    // Check if liked
    const existingLike = await this.likeRepository.findOne(userId, postId);
    if (!existingLike) {
      throw new NotFoundError('Like not found');
    }

    // Delete like
    await this.likeRepository.delete(userId, postId);

    // Create activity for unlike
    await this.activityRepository.create({
      type: ActivityType.POST_UNLIKED,
      actorId: userId,
      postId: postId,
      metadata: {
        postAuthor: post.authorId,
      },
    });

    // Get updated like count
    const likeCount = await this.likeRepository.countByPostId(postId);

    return { likeCount };
  }

  async getPostLikes(postId: string) {
    const likeCount = await this.likeRepository.countByPostId(postId);
    return { likeCount };
  }

  async getUserLikes(userId: string, page: number, limit: number) {
    const skip = (page - 1) * limit;
    const likes = await this.likeRepository.findLikesByUserId(userId, skip, limit);

    return likes;
  }

  async hasUserLikedPost(userId: string, postId: string): Promise<boolean> {
    const like = await this.likeRepository.findOne(userId, postId);
    return !!like;
  }
}
