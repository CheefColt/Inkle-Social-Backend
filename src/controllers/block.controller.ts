import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { BlockService } from '../services/block.service';
import { ResponseUtil } from '../utils/response';

export class BlockController {
  private blockService: BlockService;

  constructor() {
    this.blockService = new BlockService();
  }

  blockUser = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userId } = req.params;
      const blockerId = req.user!.id;

      const block = await this.blockService.blockUser(blockerId, userId);

      ResponseUtil.created(res, block, 'User blocked successfully');
    } catch (error) {
      next(error);
    }
  };

  unblockUser = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userId } = req.params;
      const blockerId = req.user!.id;

      const result = await this.blockService.unblockUser(blockerId, userId);

      ResponseUtil.success(res, result, 'User unblocked successfully');
    } catch (error) {
      next(error);
    }
  };

  getBlockedUsers = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user!.id;

      const users = await this.blockService.getBlockedUsers(userId);

      ResponseUtil.success(res, users, 'Blocked users retrieved successfully');
    } catch (error) {
      next(error);
    }
  };
}
