import prisma from '../config/database';
import { Block } from '@prisma/client';

export class BlockRepository {
  async create(blockerId: string, blockedId: string): Promise<Block> {
    return await prisma.block.create({
      data: {
        blockerId,
        blockedId,
      },
    });
  }

  async delete(blockerId: string, blockedId: string): Promise<void> {
    await prisma.block.delete({
      where: {
        blockerId_blockedId: {
          blockerId,
          blockedId,
        },
      },
    });
  }

  async findOne(blockerId: string, blockedId: string): Promise<Block | null> {
    return await prisma.block.findUnique({
      where: {
        blockerId_blockedId: {
          blockerId,
          blockedId,
        },
      },
    });
  }

  async getBlockedUsers(userId: string): Promise<string[]> {
    const blocks = await prisma.block.findMany({
      where: { blockerId: userId },
      select: { blockedId: true },
    });

    return blocks.map((b) => b.blockedId);
  }

  async getBlockedByUsers(userId: string): Promise<string[]> {
    const blocks = await prisma.block.findMany({
      where: { blockedId: userId },
      select: { blockerId: true },
    });

    return blocks.map((b) => b.blockerId);
  }

  async getAllBlockedRelations(userId: string): Promise<string[]> {
    const [blocked, blockedBy] = await Promise.all([
      this.getBlockedUsers(userId),
      this.getBlockedByUsers(userId),
    ]);

    return [...new Set([...blocked, ...blockedBy])];
  }

  async isBlocked(userId: string, targetUserId: string): Promise<boolean> {
    const block = await prisma.block.findFirst({
      where: {
        OR: [
          { blockerId: userId, blockedId: targetUserId },
          { blockerId: targetUserId, blockedId: userId },
        ],
      },
    });

    return !!block;
  }
}
