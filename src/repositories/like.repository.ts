import prisma from '../config/database';
import { Like } from '@prisma/client';

export class LikeRepository {
  async create(userId: string, postId: string): Promise<Like> {
    return await prisma.like.create({
      data: {
        userId,
        postId,
      },
    });
  }

  async delete(userId: string, postId: string): Promise<void> {
    await prisma.like.delete({
      where: {
        userId_postId: {
          userId,
          postId,
        },
      },
    });
  }

  async findOne(userId: string, postId: string): Promise<Like | null> {
    return await prisma.like.findUnique({
      where: {
        userId_postId: {
          userId,
          postId,
        },
      },
    });
  }

  async countByPostId(postId: string): Promise<number> {
    return await prisma.like.count({
      where: { postId },
    });
  }

  async findLikesByUserId(userId: string, skip: number, take: number) {
    return await prisma.like.findMany({
      where: { userId },
      skip,
      take,
      orderBy: { createdAt: 'desc' },
      include: {
        post: {
          include: {
            author: {
              select: {
                id: true,
                username: true,
                firstName: true,
                lastName: true,
                avatar: true,
              },
            },
          },
        },
      },
    });
  }
}
