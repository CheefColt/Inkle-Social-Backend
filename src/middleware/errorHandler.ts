import { Request, Response, NextFunction } from 'express';
import { logger } from '../config/logger';
import { AppError } from '../utils/errors';
import { ResponseUtil } from '../utils/response';

export const errorHandler = (
  err: Error | AppError,
  req: Request,
  res: Response,
  _next: NextFunction
) => {
  logger.error(`Error: ${err.message}`, { stack: err.stack });

  if (err instanceof AppError) {
    return ResponseUtil.error(res, err.message, err.statusCode);
  }

  // Default server error
  return ResponseUtil.error(res, 'Internal Server Error', 500, err.message);
};

export const notFoundHandler = (req: Request, res: Response) => {
  return ResponseUtil.error(res, `Route ${req.originalUrl} not found`, 404);
};
