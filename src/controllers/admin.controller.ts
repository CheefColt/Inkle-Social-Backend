import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { AdminService } from '../services/admin.service';
import { ResponseUtil } from '../utils/response';
import { PaginationUtil } from '../utils/pagination';

export class AdminController {
  private adminService: AdminService;

  constructor() {
    this.adminService = new AdminService();
  }

  deleteUser = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userId } = req.params;
      const { reason } = req.body;
      const adminId = req.user!.id;
      const adminRole = req.user!.role;

      await this.adminService.deleteUser(adminId, adminRole, userId, reason);

      ResponseUtil.success(res, null, 'User deleted successfully');
    } catch (error) {
      next(error);
    }
  };

  deletePost = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { postId } = req.params;
      const { reason } = req.body;
      const adminId = req.user!.id;
      const adminRole = req.user!.role;

      await this.adminService.deletePost(adminId, adminRole, postId, reason);

      ResponseUtil.success(res, null, 'Post deleted successfully');
    } catch (error) {
      next(error);
    }
  };

  deleteLike = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userId, postId } = req.params;
      const { reason } = req.body;
      const adminId = req.user!.id;
      const adminRole = req.user!.role;

      await this.adminService.deleteLike(adminId, adminRole, userId, postId, reason);

      ResponseUtil.success(res, null, 'Like deleted successfully');
    } catch (error) {
      next(error);
    }
  };

  getAdminActions = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { page, limit } = PaginationUtil.getPaginationParams(req);

      const { actions, total } = await this.adminService.getAdminActions(page, limit);

      ResponseUtil.paginated(
        res,
        actions,
        page,
        limit,
        total,
        'Admin actions retrieved successfully'
      );
    } catch (error) {
      next(error);
    }
  };

  getMyActions = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { page, limit } = PaginationUtil.getPaginationParams(req);
      const adminId = req.user!.id;

      const actions = await this.adminService.getAdminActionsByAdmin(adminId, page, limit);

      ResponseUtil.success(res, actions, 'Your admin actions retrieved successfully');
    } catch (error) {
      next(error);
    }
  };

  getSystemStats = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const stats = await this.adminService.getSystemStats();

      ResponseUtil.success(res, stats, 'System stats retrieved successfully');
    } catch (error) {
      next(error);
    }
  };
}
