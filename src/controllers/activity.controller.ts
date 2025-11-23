import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { ActivityService } from '../services/activity.service';
import { ResponseUtil } from '../utils/response';
import { PaginationUtil } from '../utils/pagination';

export class ActivityController {
  private activityService: ActivityService;

  constructor() {
    this.activityService = new ActivityService();
  }

  getActivityFeed = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const userId = req.user!.id;
      const { page, limit } = PaginationUtil.getPaginationParams(req);

      const result = await this.activityService.getActivityFeed(userId, page, limit);

      ResponseUtil.paginated(
        res,
        result.activities,
        page,
        limit,
        result.total,
        'Activity feed retrieved successfully'
      );
    } catch (error) {
      next(error);
    }
  };

  getGroupedActivities = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const userId = req.user!.id;
      const { page, limit } = PaginationUtil.getPaginationParams(req);

      const groupedActivities = await this.activityService.getGroupedActivities(
        userId,
        page,
        limit
      );

      ResponseUtil.success(
        res,
        groupedActivities,
        'Grouped activities retrieved successfully'
      );
    } catch (error) {
      next(error);
    }
  };
}
