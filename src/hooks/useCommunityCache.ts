import { useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CommunityPost, CommunityComment } from '../types';

const CACHE_KEYS = {
  POSTS: 'community_posts_cache',
  COMMENTS: 'community_comments_cache',
  USER_INTERACTIONS: 'user_interactions_cache',
};

const CACHE_EXPIRY = 30 * 60 * 1000; // 30分钟

interface CacheItem<T> {
  data: T;
  timestamp: number;
  expiry: number;
}

interface UserInteraction {
  postId: string;
  isLiked: boolean;
  isBookmarked: boolean;
  timestamp: number;
}

export const useCommunityCache = () => {
  const [isLoading, setIsLoading] = useState(false);

  const setCache = useCallback(async <T>(key: string, data: T, customExpiry?: number): Promise<void> => {
    try {
      const cacheItem: CacheItem<T> = {
        data,
        timestamp: Date.now(),
        expiry: customExpiry || CACHE_EXPIRY,
      };
      await AsyncStorage.setItem(key, JSON.stringify(cacheItem));
    } catch (error) {
      console.error('Set cache error:', error);
    }
  }, []);

  const getCache = useCallback(async <T>(key: string): Promise<T | null> => {
    try {
      const cached = await AsyncStorage.getItem(key);
      if (!cached) return null;

      const cacheItem: CacheItem<T> = JSON.parse(cached);
      const now = Date.now();

      if (now - cacheItem.timestamp > cacheItem.expiry) {
        await AsyncStorage.removeItem(key);
        return null;
      }

      return cacheItem.data;
    } catch (error) {
      console.error('Get cache error:', error);
      return null;
    }
  }, []);

  const cachePosts = useCallback(async (communityType: string, posts: CommunityPost[]): Promise<void> => {
    const key = `${CACHE_KEYS.POSTS}_${communityType}`;
    await setCache(key, posts);
  }, [setCache]);

  const getCachedPosts = useCallback(async (communityType: string): Promise<CommunityPost[] | null> => {
    const key = `${CACHE_KEYS.POSTS}_${communityType}`;
    return await getCache<CommunityPost[]>(key);
  }, [getCache]);

  const cacheComments = useCallback(async (postId: string, comments: CommunityComment[]): Promise<void> => {
    const key = `${CACHE_KEYS.COMMENTS}_${postId}`;
    await setCache(key, comments);
  }, [setCache]);

  const getCachedComments = useCallback(async (postId: string): Promise<CommunityComment[] | null> => {
    const key = `${CACHE_KEYS.COMMENTS}_${postId}`;
    return await getCache<CommunityComment[]>(key);
  }, [getCache]);

  const updateCachedPost = useCallback(async (
    communityType: string, 
    postId: string, 
    updates: Partial<CommunityPost>
  ): Promise<void> => {
    try {
      const cachedPosts = await getCachedPosts(communityType);
      if (!cachedPosts) return;

      const updatedPosts = cachedPosts.map(post => 
        post.id === postId ? { ...post, ...updates } : post
      );

      await cachePosts(communityType, updatedPosts);
    } catch (error) {
      console.error('Update cached post error:', error);
    }
  }, [getCachedPosts, cachePosts]);

  return {
    isLoading,
    cachePosts,
    getCachedPosts,
    cacheComments,
    getCachedComments,
    updateCachedPost,
  };
};
