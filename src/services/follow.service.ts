import { FollowRepository } from '../repositories/follow.repository';
import { UserRepository } from '../repositories/user.repository';
import { BlockRepository } from '../repositories/block.repository';
import { ActivityRepository } from '../repositories/activity.repository';
import { NotFoundError, ConflictError, BadRequestError, ForbiddenError } from '../utils/errors';
import { ActivityType } from '@prisma/client';

export class FollowService {
  private followRepository: FollowRepository;
  private userRepository: UserRepository;
  private blockRepository: BlockRepository;
  private activityRepository: ActivityRepository;

  constructor() {
    this.followRepository = new FollowRepository();
    this.userRepository = new UserRepository();
    this.blockRepository = new BlockRepository();
    this.activityRepository = new ActivityRepository();
  }

  async followUser(followerId: string, followingId: string) {
    if (followerId === followingId) {
      throw new BadRequestError('You cannot follow yourself');
    }

    // Check if user exists
    const userToFollow = await this.userRepository.findById(followingId);
    if (!userToFollow) {
      throw new NotFoundError('User not found');
    }

    // Check if blocked
    const isBlocked = await this.blockRepository.isBlocked(followerId, followingId);
    if (isBlocked) {
      throw new ForbiddenError('Cannot follow this user');
    }

    // Check if already following
    const existingFollow = await this.followRepository.findOne(followerId, followingId);
    if (existingFollow) {
      throw new ConflictError('Already following this user');
    }

    // Create follow
    const follow = await this.followRepository.create(followerId, followingId);

    // Create activity
    await this.activityRepository.create({
      type: ActivityType.USER_FOLLOWED,
      actorId: followerId,
      followId: follow.id,
      metadata: {
        targetUserId: followingId,
        targetUsername: userToFollow.username,
      },
    });

    return follow;
  }

  async unfollowUser(followerId: string, followingId: string) {
    if (followerId === followingId) {
      throw new BadRequestError('Invalid operation');
    }

    // Check if following
    const existingFollow = await this.followRepository.findOne(followerId, followingId);
    if (!existingFollow) {
      throw new NotFoundError('Not following this user');
    }

    // Delete follow
    await this.followRepository.delete(followerId, followingId);

    // Create activity
    await this.activityRepository.create({
      type: ActivityType.USER_UNFOLLOWED,
      actorId: followerId,
      metadata: {
        targetUserId: followingId,
      },
    });

    return { message: 'Unfollowed successfully' };
  }

  async getFollowers(userId: string, page: number, limit: number, requesterId?: string) {
    // Check if blocked
    if (requesterId && requesterId !== userId) {
      const isBlocked = await this.blockRepository.isBlocked(requesterId, userId);
      if (isBlocked) {
        return { followers: [], total: 0 };
      }
    }

    const skip = (page - 1) * limit;
    const [followers, total] = await Promise.all([
      this.followRepository.getFollowers(userId, skip, limit),
      this.followRepository.countFollowers(userId),
    ]);

    return { followers, total };
  }

  async getFollowing(userId: string, page: number, limit: number, requesterId?: string) {
    // Check if blocked
    if (requesterId && requesterId !== userId) {
      const isBlocked = await this.blockRepository.isBlocked(requesterId, userId);
      if (isBlocked) {
        return { following: [], total: 0 };
      }
    }

    const skip = (page - 1) * limit;
    const [following, total] = await Promise.all([
      this.followRepository.getFollowing(userId, skip, limit),
      this.followRepository.countFollowing(userId),
    ]);

    return { following, total };
  }

  async isFollowing(followerId: string, followingId: string): Promise<boolean> {
    const follow = await this.followRepository.findOne(followerId, followingId);
    return !!follow;
  }
}
