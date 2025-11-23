import prisma from '../config/database';
import { Post, PostVisibility } from '@prisma/client';

export class PostRepository {
  async create(data: {
    content: string;
    authorId: string;
    visibility?: PostVisibility;
  }): Promise<Post> {
    return await prisma.post.create({
      data,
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
    });
  }

  async findById(id: string): Promise<Post | null> {
    return await prisma.post.findUnique({
      where: { id, isDeleted: false },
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
        _count: {
          select: {
            likes: true,
          },
        },
      },
    });
  }

  async findMany(skip: number, take: number, authorId?: string): Promise<Post[]> {
    return await prisma.post.findMany({
      where: {
        isDeleted: false,
        ...(authorId && { authorId }),
      },
      skip,
      take,
      orderBy: { createdAt: 'desc' },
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
        _count: {
          select: {
            likes: true,
          },
        },
      },
    });
  }

  async count(authorId?: string): Promise<number> {
    return await prisma.post.count({
      where: {
        isDeleted: false,
        ...(authorId && { authorId }),
      },
    });
  }

  async update(id: string, data: Partial<Post>): Promise<Post> {
    return await prisma.post.update({
      where: { id },
      data,
    });
  }

  async softDelete(id: string, deletedBy?: string): Promise<Post> {
    return await prisma.post.update({
      where: { id },
      data: {
        isDeleted: true,
        deletedAt: new Date(),
        deletedBy,
      },
    });
  }

  async getFeedPosts(
    userId: string,
    skip: number,
    take: number,
    blockedUserIds: string[]
  ): Promise<Post[]> {
    return await prisma.post.findMany({
      where: {
        isDeleted: false,
        authorId: { notIn: blockedUserIds },
        OR: [
          { visibility: PostVisibility.PUBLIC },
          {
            visibility: PostVisibility.FOLLOWERS_ONLY,
            author: {
              followers: {
                some: {
                  followerId: userId,
                },
              },
            },
          },
          { authorId: userId },
        ],
      },
      skip,
      take,
      orderBy: { createdAt: 'desc' },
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
        _count: {
          select: {
            likes: true,
          },
        },
      },
    });
  }
}
