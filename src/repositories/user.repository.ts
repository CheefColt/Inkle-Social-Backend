import prisma from '../config/database';
import { Role, User } from '@prisma/client';

export class UserRepository {
  async create(data: {
    email: string;
    username: string;
    password: string;
    firstName?: string;
    lastName?: string;
    role?: Role;
  }): Promise<User> {
    return await prisma.user.create({
      data,
    });
  }

  async findById(id: string): Promise<User | null> {
    return await prisma.user.findUnique({
      where: { id, isActive: true, deletedAt: null },
    });
  }

  async findByEmail(email: string): Promise<User | null> {
    return await prisma.user.findUnique({
      where: { email },
    });
  }

  async findByUsername(username: string): Promise<User | null> {
    return await prisma.user.findUnique({
      where: { username },
    });
  }

  async update(id: string, data: Partial<User>): Promise<User> {
    return await prisma.user.update({
      where: { id },
      data,
    });
  }

  async softDelete(id: string): Promise<User> {
    return await prisma.user.update({
      where: { id },
      data: {
        isActive: false,
        deletedAt: new Date(),
      },
    });
  }

  async findMany(skip: number, take: number): Promise<User[]> {
    return await prisma.user.findMany({
      where: { isActive: true, deletedAt: null },
      skip,
      take,
      orderBy: { createdAt: 'desc' },
    });
  }

  async count(): Promise<number> {
    return await prisma.user.count({
      where: { isActive: true, deletedAt: null },
    });
  }

  async getUserWithStats(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId, isActive: true, deletedAt: null },
      include: {
        _count: {
          select: {
            posts: { where: { isDeleted: false } },
            followers: true,
            following: true,
          },
        },
      },
    });

    return user;
  }
}
