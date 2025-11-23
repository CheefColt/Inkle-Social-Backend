import { Request, Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { AuthService } from '../services/auth.service';
import { ResponseUtil } from '../utils/response';

export class AuthController {
  private authService: AuthService;

  constructor() {
    this.authService = new AuthService();
  }

  register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { email, username, password, firstName, lastName } = req.body;

      const result = await this.authService.register({
        email,
        username,
        password,
        firstName,
        lastName,
      });

      ResponseUtil.created(res, result, 'User registered successfully');
    } catch (error) {
      next(error);
    }
  };

  login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { email, password } = req.body;

      const result = await this.authService.login(email, password);

      ResponseUtil.success(res, result, 'Login successful');
    } catch (error) {
      next(error);
    }
  };

  refreshToken = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { refreshToken } = req.body;

      const tokens = await this.authService.refreshToken(refreshToken);

      ResponseUtil.success(res, tokens, 'Tokens refreshed successfully');
    } catch (error) {
      next(error);
    }
  };

  logout = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { refreshToken } = req.body;

      await this.authService.logout(refreshToken);

      ResponseUtil.success(res, null, 'Logout successful');
    } catch (error) {
      next(error);
    }
  };

  promoteToAdmin = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userId } = req.body;
      const ownerId = req.user!.id;

      const user = await this.authService.promoteToAdmin(ownerId, userId);

      ResponseUtil.success(res, user, 'User promoted to admin successfully');
    } catch (error) {
      next(error);
    }
  };

  demoteAdmin = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userId } = req.body;
      const ownerId = req.user!.id;

      const user = await this.authService.demoteAdmin(ownerId, userId);

      ResponseUtil.success(res, user, 'Admin demoted successfully');
    } catch (error) {
      next(error);
    }
  };

  getMe = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      ResponseUtil.success(res, req.user, 'Current user retrieved successfully');
    } catch (error) {
      next(error);
    }
  };
}
