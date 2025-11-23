import prisma from '../config/database';
import { Follow } from '@prisma/client';

export class FollowRepository {
  async create(followerId: string, followingId: string): Promise<Follow> {
    return await prisma.follow.create({
      data: {
        followerId,
        followingId,
      },
    });
  }

  async delete(followerId: string, followingId: string): Promise<void> {
    await prisma.follow.delete({
      where: {
        followerId_followingId: {
          followerId,
          followingId,
        },
      },
    });
  }

  async findOne(followerId: string, followingId: string): Promise<Follow | null> {
    return await prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId,
          followingId,
        },
      },
    });
  }

  async getFollowers(userId: string, skip: number, take: number) {
    return await prisma.follow.findMany({
      where: { followingId: userId },
      skip,
      take,
      orderBy: { createdAt: 'desc' },
      include: {
        follower: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            avatar: true,
            bio: true,
          },
        },
      },
    });
  }

  async getFollowing(userId: string, skip: number, take: number) {
    return await prisma.follow.findMany({
      where: { followerId: userId },
      skip,
      take,
      orderBy: { createdAt: 'desc' },
      include: {
        following: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            avatar: true,
            bio: true,
          },
        },
      },
    });
  }

  async countFollowers(userId: string): Promise<number> {
    return await prisma.follow.count({
      where: { followingId: userId },
    });
  }

  async countFollowing(userId: string): Promise<number> {
    return await prisma.follow.count({
      where: { followerId: userId },
    });
  }
}
