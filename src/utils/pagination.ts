import { Request } from 'express';
import { config } from '../config';
import { PaginationParams } from '../types';

export class PaginationUtil {
  static getPaginationParams(req: Request): PaginationParams {
    const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
    const limit = Math.min(
      config.pagination.maxPageSize,
      Math.max(1, parseInt(req.query.limit as string, 10) || config.pagination.defaultPageSize)
    );
    const cursor = req.query.cursor as string | undefined;

    return { page, limit, cursor };
  }

  static getSkip(page: number, limit: number): number {
    return (page - 1) * limit;
  }
}
