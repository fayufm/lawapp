// React Hook for optimized caching
import { useState, useEffect, useCallback, useRef } from 'react';
import { lawyerCacheManager, OptimizedCacheManager } from '../utils/cacheOptimization';
import { LawyerProfile } from '../types';

interface CacheHookOptions {
  ttl?: number;
  maxSize?: number;
  strategy?: 'LRU' | 'LFU' | 'FIFO';
  enablePersistence?: boolean;
}

// 通用缓存Hook
export function useCache<T>(options: CacheHookOptions = {}) {
  const cacheRef = useRef<OptimizedCacheManager<T>>();
  
  if (!cacheRef.current) {
    cacheRef.current = new OptimizedCacheManager<T>({
      ttl: 300000,
      maxSize: 100,
      strategy: 'LRU',
      ...options
    });
  }

  const cache = cacheRef.current;

  const set = useCallback((key: string, data: T, customTtl?: number) => {
    cache.set(key, data, customTtl);
  }, [cache]);

  const get = useCallback((key: string): T | null => {
    return cache.get(key);
  }, [cache]);

  const has = useCallback((key: string): boolean => {
    return cache.has(key);
  }, [cache]);

  const remove = useCallback((key: string): boolean => {
    return cache.delete(key);
  }, [cache]);

  const clear = useCallback(() => {
    cache.clear();
  }, [cache]);

  const getStats = useCallback(() => {
    return cache.getStats();
  }, [cache]);

  const cleanup = useCallback(() => {
    return cache.cleanup();
  }, [cache]);

  // 定期清理过期缓存
  useEffect(() => {
    const interval = setInterval(() => {
      cleanup();
    }, 60000); // 每分钟清理一次

    return () => clearInterval(interval);
  }, [cleanup]);

  return {
    set,
    get,
    has,
    remove,
    clear,
    getStats,
    cleanup,
  };
}

// 律师数据缓存Hook
export function useLawyerCache() {
  const [cacheStats, setCacheStats] = useState(() => lawyerCacheManager.getAllStats());

  // 缓存律师信息
  const cacheLawyer = useCallback((lawyerId: string, lawyerData: LawyerProfile) => {
    lawyerCacheManager.cacheLawyer(lawyerId, lawyerData);
    setCacheStats(lawyerCacheManager.getAllStats());
  }, []);

  // 获取缓存的律师信息
  const getCachedLawyer = useCallback((lawyerId: string): LawyerProfile | null => {
    return lawyerCacheManager.getCachedLawyer(lawyerId);
  }, []);

  // 缓存搜索结果
  const cacheSearchResults = useCallback((query: string, filters: any, results: LawyerProfile[]) => {
    lawyerCacheManager.cacheSearchResults(query, filters, results);
    setCacheStats(lawyerCacheManager.getAllStats());
  }, []);

  // 获取缓存的搜索结果
  const getCachedSearchResults = useCallback((query: string, filters: any): LawyerProfile[] | null => {
    return lawyerCacheManager.getCachedSearchResults(query, filters);
  }, []);

  // 清理过期缓存
  const cleanup = useCallback(() => {
    const cleaned = lawyerCacheManager.cleanupAll();
    setCacheStats(lawyerCacheManager.getAllStats());
    return cleaned;
  }, []);

  // 清空所有缓存
  const clearAll = useCallback(() => {
    lawyerCacheManager.clearAll();
    setCacheStats(lawyerCacheManager.getAllStats());
  }, []);

  // 定期更新缓存统计
  useEffect(() => {
    const interval = setInterval(() => {
      setCacheStats(lawyerCacheManager.getAllStats());
    }, 30000); // 每30秒更新一次统计

    return () => clearInterval(interval);
  }, []);

  return {
    cacheStats,
    cacheLawyer,
    getCachedLawyer,
    cacheSearchResults,
    getCachedSearchResults,
    cleanup,
    clearAll,
  };
}

// 异步数据缓存Hook
export function useAsyncCache<T>(
  key: string,
  fetcher: () => Promise<T>,
  options: CacheHookOptions & { 
    refreshInterval?: number;
    staleWhileRevalidate?: boolean;
  } = {}
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const cache = useCache<T>(options);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const fetchData = useCallback(async (forceRefresh = false) => {
    try {
      setError(null);
      
      // 检查缓存
      if (!forceRefresh) {
        const cachedData = cache.get(key);
        if (cachedData !== null) {
          setData(cachedData);
          return cachedData;
        }
      }

      setLoading(true);
      const freshData = await fetcherRef.current();
      
      // 更新缓存和状态
      cache.set(key, freshData);
      setData(freshData);
      
      return freshData;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [key, cache]);

  // Stale-while-revalidate 策略
  const fetchWithSWR = useCallback(async () => {
    const cachedData = cache.get(key);
    
    if (cachedData !== null && options.staleWhileRevalidate) {
      // 立即返回缓存数据
      setData(cachedData);
      
      // 后台更新数据
      try {
        const freshData = await fetcherRef.current();
        cache.set(key, freshData);
        setData(freshData);
      } catch (err) {
        // 静默失败，继续使用缓存数据
        console.warn('Background refresh failed:', err);
      }
    } else {
      await fetchData();
    }
  }, [key, cache, options.staleWhileRevalidate, fetchData]);

  // 初始加载
  useEffect(() => {
    fetchWithSWR();
  }, [fetchWithSWR]);

  // 定期刷新
  useEffect(() => {
    if (options.refreshInterval) {
      const interval = setInterval(() => {
        fetchWithSWR();
      }, options.refreshInterval);

      return () => clearInterval(interval);
    }
  }, [options.refreshInterval, fetchWithSWR]);

  const refresh = useCallback(() => fetchData(true), [fetchData]);
  const invalidate = useCallback(() => {
    cache.remove(key);
    setData(null);
  }, [cache, key]);

  return {
    data,
    loading,
    error,
    refresh,
    invalidate,
    cacheStats: cache.getStats(),
  };
}

// 图片缓存Hook
export function useImageCache() {
  const cache = useCache<string>({
    ttl: 1800000, // 30分钟
    maxSize: 100,
    strategy: 'LFU',
  });

  const cacheImage = useCallback(async (url: string): Promise<string> => {
    // 检查缓存
    const cached = cache.get(url);
    if (cached) {
      return cached;
    }

    try {
      // 预加载图片
      const response = await fetch(url);
      const blob = await response.blob();
      const dataUrl = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.readAsDataURL(blob);
      });

      // 缓存图片数据
      cache.set(url, dataUrl);
      return dataUrl;
    } catch (error) {
      console.error('Failed to cache image:', error);
      return url; // 返回原始URL作为fallback
    }
  }, [cache]);

  const getCachedImage = useCallback((url: string): string | null => {
    return cache.get(url);
  }, [cache]);

  return {
    cacheImage,
    getCachedImage,
    clearCache: cache.clear,
    cacheStats: cache.getStats(),
  };
}

// 搜索历史缓存Hook
export function useSearchHistoryCache() {
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const cache = useCache<string[]>({
    ttl: 86400000, // 24小时
    maxSize: 1,
    strategy: 'LRU',
  });

  // 加载搜索历史
  useEffect(() => {
    const cached = cache.get('search_history');
    if (cached) {
      setSearchHistory(cached);
    }
  }, [cache]);

  // 添加搜索记录
  const addSearchQuery = useCallback((query: string) => {
    if (!query.trim()) return;

    const updatedHistory = [
      query,
      ...searchHistory.filter(h => h !== query)
    ].slice(0, 10); // 最多保存10条记录

    setSearchHistory(updatedHistory);
    cache.set('search_history', updatedHistory);
  }, [searchHistory, cache]);

  // 清除搜索历史
  const clearSearchHistory = useCallback(() => {
    setSearchHistory([]);
    cache.remove('search_history');
  }, [cache]);

  // 删除特定搜索记录
  const removeSearchQuery = useCallback((query: string) => {
    const updatedHistory = searchHistory.filter(h => h !== query);
    setSearchHistory(updatedHistory);
    cache.set('search_history', updatedHistory);
  }, [searchHistory, cache]);

  return {
    searchHistory,
    addSearchQuery,
    clearSearchHistory,
    removeSearchQuery,
  };
}
