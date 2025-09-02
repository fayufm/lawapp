import AsyncStorage from '@react-native-async-storage/async-storage';
import { CommunityType } from '../types/community';

export interface CommunityStats {
  totalPosts: number;
  totalComments: number;
  totalLikes: number;
  totalBookmarks: number;
  activeUsers: number;
  topTags: Array<{ tag: string; count: number }>;
  engagementRate: number;
  growthRate: number;
}

export interface UserEngagement {
  userId: string;
  postsCreated: number;
  commentsPosted: number;
  likesGiven: number;
  likesReceived: number;
  bookmarksReceived: number;
  lastActiveDate: string;
  engagementScore: number;
}

export interface PostAnalytics {
  postId: string;
  views: number;
  likes: number;
  comments: number;
  bookmarks: number;
  shares: number;
  engagementRate: number;
  reachRate: number;
  createdAt: string;
}

export interface CommunityAnalytics {
  communityType: CommunityType;
  stats: CommunityStats;
  topPosts: PostAnalytics[];
  topUsers: UserEngagement[];
  timeSeriesData: Array<{
    date: string;
    posts: number;
    comments: number;
    activeUsers: number;
  }>;
}

class AnalyticsService {
  private readonly ANALYTICS_KEY = 'community_analytics';
  private readonly USER_ENGAGEMENT_KEY = 'user_engagement';
  private readonly POST_ANALYTICS_KEY = 'post_analytics';

  // Track user action
  async trackUserAction(action: string, data: any): Promise<void> {
    try {
      const timestamp = new Date().toISOString();
      const actionData = {
        action,
        data,
        timestamp,
        userId: data.userId || 'anonymous',
      };

      // Store action for analytics
      const existingActions = await this.getStoredActions();
      existingActions.push(actionData);

      // Keep only last 1000 actions to prevent storage bloat
      const recentActions = existingActions.slice(-1000);
      await AsyncStorage.setItem('user_actions', JSON.stringify(recentActions));

      // Update real-time stats
      await this.updateRealTimeStats(action, data);
    } catch (error) {
      console.error('Error tracking user action:', error);
    }
  }

  // Get community analytics
  async getCommunityAnalytics(communityType: CommunityType): Promise<CommunityAnalytics> {
    try {
      const [stats, topPosts, topUsers, timeSeriesData] = await Promise.all([
        this.getCommunityStats(communityType),
        this.getTopPosts(communityType),
        this.getTopUsers(communityType),
        this.getTimeSeriesData(communityType),
      ]);

      return {
        communityType,
        stats,
        topPosts,
        topUsers,
        timeSeriesData,
      };
    } catch (error) {
      console.error('Error getting community analytics:', error);
      return this.getDefaultAnalytics(communityType);
    }
  }

  // Get community statistics
  async getCommunityStats(communityType: CommunityType): Promise<CommunityStats> {
    try {
      const actions = await this.getStoredActions();
      const communityActions = actions.filter(action => 
        action.data.communityType === communityType
      );

      const totalPosts = communityActions.filter(a => a.action === 'create_post').length;
      const totalComments = communityActions.filter(a => a.action === 'create_comment').length;
      const totalLikes = communityActions.filter(a => a.action === 'like_post').length;
      const totalBookmarks = communityActions.filter(a => a.action === 'bookmark_post').length;

      const uniqueUsers = new Set(communityActions.map(a => a.userId)).size;
      const topTags = this.calculateTopTags(communityActions);
      const engagementRate = this.calculateEngagementRate(communityActions);
      const growthRate = this.calculateGrowthRate(communityActions);

      return {
        totalPosts,
        totalComments,
        totalLikes,
        totalBookmarks,
        activeUsers: uniqueUsers,
        topTags,
        engagementRate,
        growthRate,
      };
    } catch (error) {
      console.error('Error getting community stats:', error);
      return this.getDefaultStats();
    }
  }

  // Get user engagement data
  async getUserEngagement(userId: string): Promise<UserEngagement> {
    try {
      const actions = await this.getStoredActions();
      const userActions = actions.filter(action => action.userId === userId);

      const postsCreated = userActions.filter(a => a.action === 'create_post').length;
      const commentsPosted = userActions.filter(a => a.action === 'create_comment').length;
      const likesGiven = userActions.filter(a => a.action === 'like_post').length;

      // Calculate likes and bookmarks received (would need cross-referencing in real app)
      const likesReceived = Math.floor(postsCreated * 2.5); // Mock calculation
      const bookmarksReceived = Math.floor(postsCreated * 1.2); // Mock calculation

      const lastActiveDate = userActions.length > 0 
        ? userActions[userActions.length - 1].timestamp 
        : new Date().toISOString();

      const engagementScore = this.calculateUserEngagementScore({
        postsCreated,
        commentsPosted,
        likesGiven,
        likesReceived,
        bookmarksReceived,
      });

      return {
        userId,
        postsCreated,
        commentsPosted,
        likesGiven,
        likesReceived,
        bookmarksReceived,
        lastActiveDate,
        engagementScore,
      };
    } catch (error) {
      console.error('Error getting user engagement:', error);
      return this.getDefaultUserEngagement(userId);
    }
  }

  // Get post analytics
  async getPostAnalytics(postId: string): Promise<PostAnalytics> {
    try {
      const actions = await this.getStoredActions();
      const postActions = actions.filter(action => 
        action.data.postId === postId
      );

      const views = postActions.filter(a => a.action === 'view_post').length;
      const likes = postActions.filter(a => a.action === 'like_post').length;
      const comments = postActions.filter(a => a.action === 'create_comment').length;
      const bookmarks = postActions.filter(a => a.action === 'bookmark_post').length;
      const shares = postActions.filter(a => a.action === 'share_post').length;

      const engagementRate = views > 0 ? ((likes + comments + bookmarks + shares) / views) * 100 : 0;
      const reachRate = views > 0 ? (views / 100) * 100 : 0; // Mock calculation

      const createAction = postActions.find(a => a.action === 'create_post');
      const createdAt = createAction ? createAction.timestamp : new Date().toISOString();

      return {
        postId,
        views,
        likes,
        comments,
        bookmarks,
        shares,
        engagementRate,
        reachRate,
        createdAt,
      };
    } catch (error) {
      console.error('Error getting post analytics:', error);
      return this.getDefaultPostAnalytics(postId);
    }
  }

  // Private helper methods
  private async getStoredActions(): Promise<any[]> {
    try {
      const stored = await AsyncStorage.getItem('user_actions');
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Error getting stored actions:', error);
      return [];
    }
  }

  private async updateRealTimeStats(action: string, data: any): Promise<void> {
    // Update real-time statistics based on action
    // This would typically update a real-time analytics dashboard
    console.log(`Real-time update: ${action}`, data);
  }

  private calculateTopTags(actions: any[]): Array<{ tag: string; count: number }> {
    const tagCounts: { [key: string]: number } = {};
    
    actions.forEach(action => {
      if (action.data.tags && Array.isArray(action.data.tags)) {
        action.data.tags.forEach((tag: string) => {
          tagCounts[tag] = (tagCounts[tag] || 0) + 1;
        });
      }
    });

    return Object.entries(tagCounts)
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }

  private calculateEngagementRate(actions: any[]): number {
    const posts = actions.filter(a => a.action === 'create_post').length;
    const engagements = actions.filter(a => 
      ['like_post', 'create_comment', 'bookmark_post', 'share_post'].includes(a.action)
    ).length;

    return posts > 0 ? (engagements / posts) * 100 : 0;
  }

  private calculateGrowthRate(actions: any[]): number {
    const now = new Date();
    const lastMonth = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    
    const recentActions = actions.filter(a => new Date(a.timestamp) >= lastMonth);
    const previousActions = actions.filter(a => new Date(a.timestamp) < lastMonth);

    const recentPosts = recentActions.filter(a => a.action === 'create_post').length;
    const previousPosts = previousActions.filter(a => a.action === 'create_post').length;

    return previousPosts > 0 ? ((recentPosts - previousPosts) / previousPosts) * 100 : 0;
  }

  private calculateUserEngagementScore(data: {
    postsCreated: number;
    commentsPosted: number;
    likesGiven: number;
    likesReceived: number;
    bookmarksReceived: number;
  }): number {
    const { postsCreated, commentsPosted, likesGiven, likesReceived, bookmarksReceived } = data;
    
    // Weighted scoring system
    const score = (
      postsCreated * 10 +
      commentsPosted * 5 +
      likesGiven * 2 +
      likesReceived * 3 +
      bookmarksReceived * 5
    );

    return Math.min(score, 100); // Cap at 100
  }

  private async getTopPosts(communityType: CommunityType): Promise<PostAnalytics[]> {
    // Mock implementation - would query actual post data
    return [];
  }

  private async getTopUsers(communityType: CommunityType): Promise<UserEngagement[]> {
    // Mock implementation - would query actual user data
    return [];
  }

  private async getTimeSeriesData(communityType: CommunityType): Promise<Array<{
    date: string;
    posts: number;
    comments: number;
    activeUsers: number;
  }>> {
    // Mock implementation - would generate time series data
    const data = [];
    const now = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      data.push({
        date: date.toISOString().split('T')[0],
        posts: Math.floor(Math.random() * 20) + 5,
        comments: Math.floor(Math.random() * 50) + 10,
        activeUsers: Math.floor(Math.random() * 100) + 20,
      });
    }
    
    return data;
  }

  private getDefaultAnalytics(communityType: CommunityType): CommunityAnalytics {
    return {
      communityType,
      stats: this.getDefaultStats(),
      topPosts: [],
      topUsers: [],
      timeSeriesData: [],
    };
  }

  private getDefaultStats(): CommunityStats {
    return {
      totalPosts: 0,
      totalComments: 0,
      totalLikes: 0,
      totalBookmarks: 0,
      activeUsers: 0,
      topTags: [],
      engagementRate: 0,
      growthRate: 0,
    };
  }

  private getDefaultUserEngagement(userId: string): UserEngagement {
    return {
      userId,
      postsCreated: 0,
      commentsPosted: 0,
      likesGiven: 0,
      likesReceived: 0,
      bookmarksReceived: 0,
      lastActiveDate: new Date().toISOString(),
      engagementScore: 0,
    };
  }

  private getDefaultPostAnalytics(postId: string): PostAnalytics {
    return {
      postId,
      views: 0,
      likes: 0,
      comments: 0,
      bookmarks: 0,
      shares: 0,
      engagementRate: 0,
      reachRate: 0,
      createdAt: new Date().toISOString(),
    };
  }

  // Clear analytics data
  async clearAnalyticsData(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([
        'user_actions',
        this.ANALYTICS_KEY,
        this.USER_ENGAGEMENT_KEY,
        this.POST_ANALYTICS_KEY,
      ]);
    } catch (error) {
      console.error('Error clearing analytics data:', error);
    }
  }
}

export const analyticsService = new AnalyticsService();
