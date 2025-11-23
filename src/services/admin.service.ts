import { Role } from '@prisma/client';
import { UserRepository } from '../repositories/user.repository';
import { PostRepository } from '../repositories/post.repository';
import { LikeRepository } from '../repositories/like.repository';
import { AdminActionRepository } from '../repositories/adminAction.repository';
import { ActivityRepository } from '../repositories/activity.repository';
import { NotFoundError, ForbiddenError, BadRequestError } from '../utils/errors';
import { ActivityType } from '@prisma/client';

export class AdminService {
  private userRepository: UserRepository;
  private postRepository: PostRepository;
  private likeRepository: LikeRepository;
  private adminActionRepository: AdminActionRepository;
  private activityRepository: ActivityRepository;

  constructor() {
    this.userRepository = new UserRepository();
    this.postRepository = new PostRepository();
    this.likeRepository = new LikeRepository();
    this.adminActionRepository = new AdminActionRepository();
    this.activityRepository = new ActivityRepository();
  }

  async deleteUser(adminId: string, adminRole: Role, userId: string, reason?: string) {
    if (adminRole !== Role.ADMIN && adminRole !== Role.OWNER) {
      throw new ForbiddenError('Insufficient permissions');
    }

    // Check if user exists
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    // Owners cannot be deleted
    if (user.role === Role.OWNER) {
      throw new ForbiddenError('Cannot delete owner accounts');
    }

    // Admins cannot delete other admins
    if (adminRole === Role.ADMIN && user.role === Role.ADMIN) {
      throw new ForbiddenError('Admins cannot delete other admins');
    }

    // Soft delete user
    const deletedUser = await this.userRepository.softDelete(userId);

    // Log admin action
    await this.adminActionRepository.create({
      adminId,
      action: 'DELETE_USER',
      targetType: 'user',
      targetId: userId,
      reason,
      metadata: {
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });

    // Create activity
    await this.activityRepository.create({
      type: ActivityType.USER_DELETED,
      actorId: adminId,
      metadata: {
        targetUserId: userId,
        targetUsername: user.username,
        deletedBy: adminRole,
        reason,
      },
    });

    return deletedUser;
  }

  async deletePost(adminId: string, adminRole: Role, postId: string, reason?: string) {
    if (adminRole !== Role.ADMIN && adminRole !== Role.OWNER) {
      throw new ForbiddenError('Insufficient permissions');
    }

    // Check if post exists
    const post = await this.postRepository.findById(postId);
    if (!post) {
      throw new NotFoundError('Post not found');
    }

    // Delete post
    const deletedPost = await this.postRepository.softDelete(postId, adminId);

    // Log admin action
    await this.adminActionRepository.create({
      adminId,
      action: 'DELETE_POST',
      targetType: 'post',
      targetId: postId,
      reason,
      metadata: {
        authorId: post.authorId,
        content: post.content.substring(0, 200),
      },
    });

    // Create activity
    await this.activityRepository.create({
      type: ActivityType.POST_DELETED,
      actorId: adminId,
      postId: postId,
      metadata: {
        deletedBy: adminRole,
        reason,
        originalAuthor: post.authorId,
      },
    });

    return deletedPost;
  }

  async deleteLike(adminId: string, adminRole: Role, userId: string, postId: string, reason?: string) {
    if (adminRole !== Role.ADMIN && adminRole !== Role.OWNER) {
      throw new ForbiddenError('Insufficient permissions');
    }

    // Check if like exists
    const like = await this.likeRepository.findOne(userId, postId);
    if (!like) {
      throw new NotFoundError('Like not found');
    }

    // Delete like
    await this.likeRepository.delete(userId, postId);

    // Log admin action
    await this.adminActionRepository.create({
      adminId,
      action: 'DELETE_LIKE',
      targetType: 'like',
      targetId: like.id,
      reason,
      metadata: {
        userId,
        postId,
      },
    });

    return { message: 'Like deleted successfully' };
  }

  async getAdminActions(page: number, limit: number) {
    const skip = (page - 1) * limit;

    const [actions, total] = await Promise.all([
      this.adminActionRepository.findMany(skip, limit),
      this.adminActionRepository.count(),
    ]);

    return { actions, total };
  }

  async getAdminActionsByAdmin(adminId: string, page: number, limit: number) {
    const skip = (page - 1) * limit;
    const actions = await this.adminActionRepository.findByAdminId(adminId, skip, limit);

    return actions;
  }

  async getSystemStats() {
    const [totalUsers, totalPosts] = await Promise.all([
      this.userRepository.count(),
      this.postRepository.count(),
    ]);

    return {
      totalUsers,
      totalPosts,
      timestamp: new Date(),
    };
  }
}
