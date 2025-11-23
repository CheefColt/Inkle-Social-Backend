import prisma from '../config/database';
import { Activity, ActivityType } from '@prisma/client';

export class ActivityRepository {
  async create(data: {
    type: ActivityType;
    actorId: string;
    postId?: string;
    likeId?: string;
    followId?: string;
    metadata?: any;
  }): Promise<Activity> {
    return await prisma.activity.create({
      data,
    });
  }

  async findMany(skip: number, take: number, blockedUserIds: string[]): Promise<Activity[]> {
    return await prisma.activity.findMany({
      where: {
        actorId: { notIn: blockedUserIds },
      },
      skip,
      take,
      orderBy: { createdAt: 'desc' },
      include: {
        actor: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            avatar: true,
          },
        },
        post: {
          select: {
            id: true,
            content: true,
            authorId: true,
          },
        },
        like: {
          select: {
            id: true,
            postId: true,
          },
        },
        follow: {
          select: {
            id: true,
            followingId: true,
            following: {
              select: {
                id: true,
                username: true,
              },
            },
          },
        },
      },
    });
  }

  async count(blockedUserIds: string[]): Promise<number> {
    return await prisma.activity.count({
      where: {
        actorId: { notIn: blockedUserIds },
      },
    });
  }

  async findRecentByType(
    type: ActivityType,
    minutes: number = 5
  ): Promise<Activity[]> {
    const timeThreshold = new Date(Date.now() - minutes * 60 * 1000);

    return await prisma.activity.findMany({
      where: {
        type,
        createdAt: { gte: timeThreshold },
      },
      orderBy: { createdAt: 'desc' },
      include: {
        actor: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
        post: {
          select: {
            id: true,
            content: true,
          },
        },
      },
    });
  }
}
