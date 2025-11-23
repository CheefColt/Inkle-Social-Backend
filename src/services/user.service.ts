import { UserRepository } from '../repositories/user.repository';
import { PostRepository } from '../repositories/post.repository';
import { LikeRepository } from '../repositories/like.repository';
import { FollowRepository } from '../repositories/follow.repository';
import { BlockRepository } from '../repositories/block.repository';
import { NotFoundError, BadRequestError } from '../utils/errors';

export class UserService {
  private userRepository: UserRepository;
  private postRepository: PostRepository;
  private likeRepository: LikeRepository;
  private followRepository: FollowRepository;
  private blockRepository: BlockRepository;

  constructor() {
    this.userRepository = new UserRepository();
    this.postRepository = new PostRepository();
    this.likeRepository = new LikeRepository();
    this.followRepository = new FollowRepository();
    this.blockRepository = new BlockRepository();
  }

  async getUserProfile(userId: string, requesterId?: string) {
    const user = await this.userRepository.getUserWithStats(userId);

    if (!user) {
      throw new NotFoundError('User not found');
    }

    // Check if blocked
    if (requesterId && requesterId !== userId) {
      const isBlocked = await this.blockRepository.isBlocked(requesterId, userId);
      if (isBlocked) {
        throw new NotFoundError('User not found');
      }
    }

    return {
      id: user.id,
      email: user.email,
      username: user.username,
      firstName: user.firstName,
      lastName: user.lastName,
      bio: user.bio,
      avatar: user.avatar,
      role: user.role,
      createdAt: user.createdAt,
      stats: {
        postsCount: user._count.posts,
        followersCount: user._count.followers,
        followingCount: user._count.following,
      },
    };
  }

  async updateProfile(userId: string, data: {
    firstName?: string;
    lastName?: string;
    bio?: string;
    avatar?: string;
  }) {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    const updatedUser = await this.userRepository.update(userId, data);

    return {
      id: updatedUser.id,
      email: updatedUser.email,
      username: updatedUser.username,
      firstName: updatedUser.firstName,
      lastName: updatedUser.lastName,
      bio: updatedUser.bio,
      avatar: updatedUser.avatar,
      role: updatedUser.role,
      updatedAt: updatedUser.updatedAt,
    };
  }

  async getAllUsers(page: number, limit: number, requesterId?: string) {
    const skip = (page - 1) * limit;
    
    // Get blocked users if requester is provided
    const blockedUserIds = requesterId 
      ? await this.blockRepository.getAllBlockedRelations(requesterId)
      : [];

    const [users, total] = await Promise.all([
      this.userRepository.findMany(skip, limit),
      this.userRepository.count(),
    ]);

    // Filter out blocked users
    const filteredUsers = users.filter(user => !blockedUserIds.includes(user.id));

    return {
      users: filteredUsers.map(user => ({
        id: user.id,
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName,
        bio: user.bio,
        avatar: user.avatar,
        createdAt: user.createdAt,
      })),
      total: total - blockedUserIds.length,
    };
  }

  async searchUsers(query: string, page: number, limit: number, requesterId?: string) {
    // This is a simple implementation. In production, you'd use full-text search
    const skip = (page - 1) * limit;
    const blockedUserIds = requesterId 
      ? await this.blockRepository.getAllBlockedRelations(requesterId)
      : [];

    const users = await this.userRepository.findMany(skip, limit);
    
    // Filter by query and blocked users
    const filteredUsers = users.filter(user => 
      !blockedUserIds.includes(user.id) &&
      (user.username.toLowerCase().includes(query.toLowerCase()) ||
       (user.firstName?.toLowerCase().includes(query.toLowerCase())) ||
       (user.lastName?.toLowerCase().includes(query.toLowerCase())))
    );

    return filteredUsers.map(user => ({
      id: user.id,
      username: user.username,
      firstName: user.firstName,
      lastName: user.lastName,
      bio: user.bio,
      avatar: user.avatar,
      createdAt: user.createdAt,
    }));
  }
}
