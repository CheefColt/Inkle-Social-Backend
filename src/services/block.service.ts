import { BlockRepository } from '../repositories/block.repository';
import { UserRepository } from '../repositories/user.repository';
import { FollowRepository } from '../repositories/follow.repository';
import { NotFoundError, ConflictError, BadRequestError } from '../utils/errors';

export class BlockService {
  private blockRepository: BlockRepository;
  private userRepository: UserRepository;
  private followRepository: FollowRepository;

  constructor() {
    this.blockRepository = new BlockRepository();
    this.userRepository = new UserRepository();
    this.followRepository = new FollowRepository();
  }

  async blockUser(blockerId: string, blockedId: string) {
    if (blockerId === blockedId) {
      throw new BadRequestError('You cannot block yourself');
    }

    // Check if user exists
    const userToBlock = await this.userRepository.findById(blockedId);
    if (!userToBlock) {
      throw new NotFoundError('User not found');
    }

    // Check if already blocked
    const existingBlock = await this.blockRepository.findOne(blockerId, blockedId);
    if (existingBlock) {
      throw new ConflictError('User already blocked');
    }

    // Create block
    const block = await this.blockRepository.create(blockerId, blockedId);

    // Remove follows in both directions
    try {
      const follow1 = await this.followRepository.findOne(blockerId, blockedId);
      if (follow1) {
        await this.followRepository.delete(blockerId, blockedId);
      }
    } catch (error) {
      // Follow doesn't exist, continue
    }

    try {
      const follow2 = await this.followRepository.findOne(blockedId, blockerId);
      if (follow2) {
        await this.followRepository.delete(blockedId, blockerId);
      }
    } catch (error) {
      // Follow doesn't exist, continue
    }

    return block;
  }

  async unblockUser(blockerId: string, blockedId: string) {
    if (blockerId === blockedId) {
      throw new BadRequestError('Invalid operation');
    }

    // Check if blocked
    const existingBlock = await this.blockRepository.findOne(blockerId, blockedId);
    if (!existingBlock) {
      throw new NotFoundError('User not blocked');
    }

    // Delete block
    await this.blockRepository.delete(blockerId, blockedId);

    return { message: 'User unblocked successfully' };
  }

  async getBlockedUsers(userId: string) {
    const blockedUserIds = await this.blockRepository.getBlockedUsers(userId);
    
    // Get user details
    const users = await Promise.all(
      blockedUserIds.map(id => this.userRepository.findById(id))
    );

    return users.filter(user => user !== null).map(user => ({
      id: user!.id,
      username: user!.username,
      firstName: user!.firstName,
      lastName: user!.lastName,
      avatar: user!.avatar,
    }));
  }

  async isBlocked(userId: string, targetUserId: string): Promise<boolean> {
    return await this.blockRepository.isBlocked(userId, targetUserId);
  }
}
