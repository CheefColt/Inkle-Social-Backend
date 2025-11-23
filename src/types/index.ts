import { Request } from 'express';
import { Role } from '@prisma/client';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    username: string;
    role: Role;
  };
}

export interface PaginationParams {
  page: number;
  limit: number;
  cursor?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

export interface JwtPayload {
  id: string;
  email: string;
  username: string;
  role: Role;
}

export interface ActivityMetadata {
  postContent?: string;
  targetUsername?: string;
  targetUserId?: string;
  adminUsername?: string;
  reason?: string;
  [key: string]: any;
}

export interface GroupedActivity {
  type: string;
  actors: Array<{
    id: string;
    username: string;
    avatar?: string;
  }>;
  actorCount: number;
  target?: {
    id: string;
    type: 'post' | 'user';
    content?: string;
  };
  timestamp: Date;
}

export interface SocketEvents {
  // Client to Server
  'activity:subscribe': () => void;
  'activity:unsubscribe': () => void;

  // Server to Client
  'activity:new': (activity: any) => void;
  'activity:grouped': (groupedActivity: GroupedActivity) => void;
  'post:liked': (data: { postId: string; userId: string; likeCount: number }) => void;
  'post:deleted': (data: { postId: string }) => void;
  'user:followed': (data: { followerId: string; followingId: string }) => void;
}
