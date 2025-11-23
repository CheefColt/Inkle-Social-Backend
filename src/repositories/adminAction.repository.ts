import prisma from '../config/database';
import { AdminAction } from '@prisma/client';

export class AdminActionRepository {
  async create(data: {
    adminId: string;
    action: string;
    targetType: string;
    targetId: string;
    reason?: string;
    metadata?: any;
  }): Promise<AdminAction> {
    return await prisma.adminAction.create({
      data,
    });
  }

  async findMany(skip: number, take: number): Promise<AdminAction[]> {
    return await prisma.adminAction.findMany({
      skip,
      take,
      orderBy: { createdAt: 'desc' },
      include: {
        admin: {
          select: {
            id: true,
            username: true,
            role: true,
          },
        },
      },
    });
  }

  async count(): Promise<number> {
    return await prisma.adminAction.count();
  }

  async findByAdminId(adminId: string, skip: number, take: number): Promise<AdminAction[]> {
    return await prisma.adminAction.findMany({
      where: { adminId },
      skip,
      take,
      orderBy: { createdAt: 'desc' },
    });
  }
}
