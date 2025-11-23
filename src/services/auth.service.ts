import { Role } from '@prisma/client';
import { UserRepository } from '../repositories/user.repository';
import { AuthUtil } from '../utils/auth';
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
  UnauthorizedError,
} from '../utils/errors';
import { JwtPayload } from '../types';
import prisma from '../config/database';

export class AuthService {
  private userRepository: UserRepository;

  constructor() {
    this.userRepository = new UserRepository();
  }

  async register(data: {
    email: string;
    username: string;
    password: string;
    firstName?: string;
    lastName?: string;
  }) {
    // Check if user already exists
    const existingEmail = await this.userRepository.findByEmail(data.email);
    if (existingEmail) {
      throw new ConflictError('Email already registered');
    }

    const existingUsername = await this.userRepository.findByUsername(data.username);
    if (existingUsername) {
      throw new ConflictError('Username already taken');
    }

    // Hash password
    const hashedPassword = await AuthUtil.hashPassword(data.password);

    // Create user
    const user = await this.userRepository.create({
      ...data,
      password: hashedPassword,
    });

    // Generate tokens
    const payload: JwtPayload = {
      id: user.id,
      email: user.email,
      username: user.username,
      role: user.role,
    };

    const tokens = AuthUtil.generateTokenPair(payload);

    // Store refresh token
    await this.storeRefreshToken(user.id, tokens.refreshToken);

    return {
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        createdAt: user.createdAt,
      },
      ...tokens,
    };
  }

  async login(email: string, password: string) {
    // Find user
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw new UnauthorizedError('Invalid credentials');
    }

    if (!user.isActive) {
      throw new UnauthorizedError('Account is deactivated');
    }

    // Verify password
    const isPasswordValid = await AuthUtil.comparePassword(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedError('Invalid credentials');
    }

    // Generate tokens
    const payload: JwtPayload = {
      id: user.id,
      email: user.email,
      username: user.username,
      role: user.role,
    };

    const tokens = AuthUtil.generateTokenPair(payload);

    // Store refresh token
    await this.storeRefreshToken(user.id, tokens.refreshToken);

    return {
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        createdAt: user.createdAt,
      },
      ...tokens,
    };
  }

  async refreshToken(refreshToken: string) {
    try {
      const payload = AuthUtil.verifyRefreshToken(refreshToken);

      // Verify token exists in database
      const tokenRecord = await prisma.refreshToken.findUnique({
        where: { token: refreshToken },
      });

      if (!tokenRecord) {
        throw new UnauthorizedError('Invalid refresh token');
      }

      // Generate new tokens
      const newTokens = AuthUtil.generateTokenPair(payload);

      // Delete old refresh token and store new one
      await prisma.refreshToken.delete({
        where: { token: refreshToken },
      });

      await this.storeRefreshToken(payload.id, newTokens.refreshToken);

      return newTokens;
    } catch (error) {
      throw new UnauthorizedError('Invalid or expired refresh token');
    }
  }

  async logout(refreshToken: string) {
    await prisma.refreshToken.deleteMany({
      where: { token: refreshToken },
    });
  }

  private async storeRefreshToken(userId: string, token: string) {
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30); // 30 days

    await prisma.refreshToken.create({
      data: {
        token,
        userId,
        expiresAt,
      },
    });
  }

  async promoteToAdmin(ownerId: string, userId: string) {
    // Verify owner
    const owner = await this.userRepository.findById(ownerId);
    if (!owner || owner.role !== Role.OWNER) {
      throw new UnauthorizedError('Only owners can promote users to admin');
    }

    // Get target user
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    if (user.role === Role.OWNER) {
      throw new BadRequestError('Cannot modify owner role');
    }

    // Update user role
    const updatedUser = await this.userRepository.update(userId, { role: Role.ADMIN });

    return updatedUser;
  }

  async demoteAdmin(ownerId: string, adminId: string) {
    // Verify owner
    const owner = await this.userRepository.findById(ownerId);
    if (!owner || owner.role !== Role.OWNER) {
      throw new UnauthorizedError('Only owners can demote admins');
    }

    // Get target admin
    const admin = await this.userRepository.findById(adminId);
    if (!admin) {
      throw new NotFoundError('Admin not found');
    }

    if (admin.role !== Role.ADMIN) {
      throw new BadRequestError('User is not an admin');
    }

    // Update user role
    const updatedUser = await this.userRepository.update(adminId, { role: Role.USER });

    return updatedUser;
  }
}
