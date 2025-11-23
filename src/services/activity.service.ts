import { ActivityRepository } from '../repositories/activity.repository';
import { BlockRepository } from '../repositories/block.repository';
import { redisClient } from '../config/redis';
import { config } from '../config';
import { ActivityType } from '@prisma/client';
import { GroupedActivity } from '../types';

export class ActivityService {
  private activityRepository: ActivityRepository;
  private blockRepository: BlockRepository;

  constructor() {
    this.activityRepository = new ActivityRepository();
    this.blockRepository = new BlockRepository();
  }

  async getActivityFeed(userId: string, page: number, limit: number) {
    // Check cache first
    const cacheKey = `activity:feed:${userId}:${page}:${limit}`;
    const cachedFeed = await redisClient.get(cacheKey);

    if (cachedFeed) {
      return JSON.parse(cachedFeed);
    }

    const skip = (page - 1) * limit;
    const blockedUserIds = await this.blockRepository.getAllBlockedRelations(userId);

    const [activities, total] = await Promise.all([
      this.activityRepository.findMany(skip, limit, blockedUserIds),
      this.activityRepository.count(blockedUserIds),
    ]);

    const result = { activities, total, page, limit };

    // Cache for 5 minutes
    await redisClient.set(
      cacheKey,
      JSON.stringify(result),
      config.cache.activityFeedTtl
    );

    return result;
  }

  async getGroupedActivities(userId: string, page: number, limit: number) {
    const { activities } = await this.getActivityFeed(userId, page, limit);

    // Group similar activities that happened within 5 minutes
    const groupedActivities: GroupedActivity[] = [];
    const activityGroups = new Map<string, any[]>();

    for (const activity of activities) {
      // Create a group key based on activity type and target
      let groupKey = '';

      if (activity.type === ActivityType.POST_LIKED && activity.postId) {
        groupKey = `LIKE:${activity.postId}`;
      } else if (activity.type === ActivityType.USER_FOLLOWED && activity.follow?.followingId) {
        groupKey = `FOLLOW:${activity.follow.followingId}`;
      } else {
        groupKey = `${activity.type}:${activity.id}`;
      }

      if (!activityGroups.has(groupKey)) {
        activityGroups.set(groupKey, []);
      }

      activityGroups.get(groupKey)!.push(activity);
    }

    // Transform groups into grouped activities
    for (const [key, group] of activityGroups) {
      const firstActivity = group[0];
      const actors = group.map(a => ({
        id: a.actor.id,
        username: a.actor.username,
        avatar: a.actor.avatar,
      }));

      const grouped: GroupedActivity = {
        type: firstActivity.type,
        actors,
        actorCount: actors.length,
        timestamp: firstActivity.createdAt,
      };

      // Add target information
      if (firstActivity.post) {
        grouped.target = {
          id: firstActivity.post.id,
          type: 'post',
          content: firstActivity.post.content.substring(0, 100),
        };
      } else if (firstActivity.follow?.following) {
        grouped.target = {
          id: firstActivity.follow.following.id,
          type: 'user',
        };
      }

      groupedActivities.push(grouped);
    }

    // Sort by timestamp
    groupedActivities.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

    return groupedActivities;
  }

  async invalidateActivityCache(userId: string) {
    // Invalidate all activity feed cache for this user
    await redisClient.flushPattern(`activity:feed:${userId}:*`);
  }

  async getRecentActivitiesByType(type: ActivityType, minutes: number = 5) {
    return await this.activityRepository.findRecentByType(type, minutes);
  }
}
