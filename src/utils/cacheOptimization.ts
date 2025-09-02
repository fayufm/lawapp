// 缓存优化工具
import { CacheManager } from './storageUtils';

interface CacheConfig {
  ttl: number;
  maxSize: number;
  strategy: 'LRU' | 'LFU' | 'FIFO';
}

interface CacheItem<T> {
  data: T;
  timestamp: number;
  accessCount: number;
  lastAccessed: number;
}

export class OptimizedCacheManager<T = any> {
  private cache = new Map<string, CacheItem<T>>();
  private config: CacheConfig;
  private accessOrder: string[] = [];

  constructor(config: Partial<CacheConfig> = {}) {
    this.config = {
      ttl: 300000, // 5分钟默认TTL
      maxSize: 100,
      strategy: 'LRU',
      ...config,
    };
  }

  // 设置缓存项
  set(key: string, data: T, customTtl?: number): void {
    const now = Date.now();
    const item: CacheItem<T> = {
      data,
      timestamp: now,
      accessCount: 0,
      lastAccessed: now,
    };

    // 如果超过最大容量，清理缓存
    if (this.cache.size >= this.config.maxSize) {
      this.evict();
    }

    this.cache.set(key, item);
    this.updateAccessOrder(key);
  }

  // 获取缓存项
  get(key: string): T | null {
    const item = this.cache.get(key);
    if (!item) return null;

    const now = Date.now();
    
    // 检查是否过期
    if (now - item.timestamp > this.config.ttl) {
      this.cache.delete(key);
      this.removeFromAccessOrder(key);
      return null;
    }

    // 更新访问信息
    item.accessCount++;
    item.lastAccessed = now;
    this.updateAccessOrder(key);

    return item.data;
  }

  // 检查缓存是否存在
  has(key: string): boolean {
    return this.get(key) !== null;
  }

  // 删除缓存项
  delete(key: string): boolean {
    const deleted = this.cache.delete(key);
    if (deleted) {
      this.removeFromAccessOrder(key);
    }
    return deleted;
  }

  // 清空缓存
  clear(): void {
    this.cache.clear();
    this.accessOrder = [];
  }

  // 获取缓存统计信息
  getStats() {
    const now = Date.now();
    let validItems = 0;
    let expiredItems = 0;

    for (const [key, item] of this.cache.entries()) {
      if (now - item.timestamp > this.config.ttl) {
        expiredItems++;
      } else {
        validItems++;
      }
    }

    return {
      totalItems: this.cache.size,
      validItems,
      expiredItems,
      maxSize: this.config.maxSize,
      hitRate: this.calculateHitRate(),
    };
  }

  // 清理过期项
  cleanup(): number {
    const now = Date.now();
    const expiredKeys: string[] = [];

    for (const [key, item] of this.cache.entries()) {
      if (now - item.timestamp > this.config.ttl) {
        expiredKeys.push(key);
      }
    }

    expiredKeys.forEach(key => {
      this.cache.delete(key);
      this.removeFromAccessOrder(key);
    });

    return expiredKeys.length;
  }

  // 缓存淘汰策略
  private evict(): void {
    if (this.cache.size === 0) return;

    let keyToEvict: string;

    switch (this.config.strategy) {
      case 'LRU':
        keyToEvict = this.accessOrder[0];
        break;
      case 'LFU':
        keyToEvict = this.findLFUKey();
        break;
      case 'FIFO':
        keyToEvict = this.cache.keys().next().value;
        break;
      default:
        keyToEvict = this.accessOrder[0];
    }

    this.cache.delete(keyToEvict);
    this.removeFromAccessOrder(keyToEvict);
  }

  // 找到访问频率最低的键
  private findLFUKey(): string {
    let minAccessCount = Infinity;
    let lfuKey = '';

    for (const [key, item] of this.cache.entries()) {
      if (item.accessCount < minAccessCount) {
        minAccessCount = item.accessCount;
        lfuKey = key;
      }
    }

    return lfuKey;
  }

  // 更新访问顺序
  private updateAccessOrder(key: string): void {
    this.removeFromAccessOrder(key);
    this.accessOrder.push(key);
  }

  // 从访问顺序中移除
  private removeFromAccessOrder(key: string): void {
    const index = this.accessOrder.indexOf(key);
    if (index > -1) {
      this.accessOrder.splice(index, 1);
    }
  }

  // 计算命中率
  private calculateHitRate(): number {
    // 这里可以实现更复杂的命中率计算逻辑
    return 0.85; // 示例值
  }
}

// 专用缓存管理器
export class LawyerCacheManager {
  private lawyerCache = new OptimizedCacheManager({
    ttl: 600000, // 10分钟
    maxSize: 50,
    strategy: 'LRU',
  });

  private searchCache = new OptimizedCacheManager({
    ttl: 300000, // 5分钟
    maxSize: 30,
    strategy: 'LRU',
  });

  private imageCache = new OptimizedCacheManager({
    ttl: 1800000, // 30分钟
    maxSize: 100,
    strategy: 'LFU',
  });

  // 缓存律师信息
  cacheLawyer(lawyerId: string, lawyerData: any): void {
    this.lawyerCache.set(`lawyer_${lawyerId}`, lawyerData);
  }

  // 获取缓存的律师信息
  getCachedLawyer(lawyerId: string): any | null {
    return this.lawyerCache.get(`lawyer_${lawyerId}`);
  }

  // 缓存搜索结果
  cacheSearchResults(query: string, filters: any, results: any[]): void {
    const cacheKey = this.generateSearchCacheKey(query, filters);
    this.searchCache.set(cacheKey, results);
  }

  // 获取缓存的搜索结果
  getCachedSearchResults(query: string, filters: any): any[] | null {
    const cacheKey = this.generateSearchCacheKey(query, filters);
    return this.searchCache.get(cacheKey);
  }

  // 缓存图片
  cacheImage(url: string, imageData: any): void {
    this.imageCache.set(`image_${url}`, imageData);
  }

  // 获取缓存的图片
  getCachedImage(url: string): any | null {
    return this.imageCache.get(`image_${url}`);
  }

  // 生成搜索缓存键
  private generateSearchCacheKey(query: string, filters: any): string {
    const filterString = JSON.stringify(filters);
    return `search_${query}_${filterString}`;
  }

  // 获取所有缓存统计
  getAllStats() {
    return {
      lawyers: this.lawyerCache.getStats(),
      searches: this.searchCache.getStats(),
      images: this.imageCache.getStats(),
    };
  }

  // 清理所有过期缓存
  cleanupAll(): number {
    const lawyerCleaned = this.lawyerCache.cleanup();
    const searchCleaned = this.searchCache.cleanup();
    const imageCleaned = this.imageCache.cleanup();
    
    return lawyerCleaned + searchCleaned + imageCleaned;
  }

  // 清空所有缓存
  clearAll(): void {
    this.lawyerCache.clear();
    this.searchCache.clear();
    this.imageCache.clear();
  }
}

// 智能预加载管理器
export class PreloadManager {
  private preloadQueue = new Set<string>();
  private preloadCache = new OptimizedCacheManager({
    ttl: 1800000, // 30分钟
    maxSize: 200,
    strategy: 'LRU',
  });

  // 添加预加载任务
  addToPreloadQueue(key: string, loader: () => Promise<any>): void {
    if (this.preloadQueue.has(key) || this.preloadCache.has(key)) {
      return;
    }

    this.preloadQueue.add(key);
    this.executePreload(key, loader);
  }

  // 执行预加载
  private async executePreload(key: string, loader: () => Promise<any>): Promise<void> {
    try {
      const data = await loader();
      this.preloadCache.set(key, data);
      this.preloadQueue.delete(key);
    } catch (error) {
      console.error(`Preload failed for ${key}:`, error);
      this.preloadQueue.delete(key);
    }
  }

  // 获取预加载的数据
  getPreloadedData(key: string): any | null {
    return this.preloadCache.get(key);
  }

  // 预加载律师详情
  preloadLawyerDetails(lawyerIds: string[]): void {
    lawyerIds.forEach(id => {
      this.addToPreloadQueue(`lawyer_detail_${id}`, async () => {
        // 这里应该调用实际的API
        const response = await fetch(`/api/lawyers/${id}`);
        return response.json();
      });
    });
  }

  // 预加载搜索结果
  preloadSearchResults(queries: string[]): void {
    queries.forEach(query => {
      this.addToPreloadQueue(`search_${query}`, async () => {
        // 这里应该调用实际的搜索API
        const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        return response.json();
      });
    });
  }

  // 获取预加载状态
  getPreloadStatus() {
    return {
      queueSize: this.preloadQueue.size,
      cacheStats: this.preloadCache.getStats(),
    };
  }
}

// 缓存优化工具实例
export const lawyerCacheManager = new LawyerCacheManager();
export const preloadManager = new PreloadManager();

// 缓存装饰器
export function cached(ttl: number = 300000) {
  return function (target: any, propertyName: string, descriptor: PropertyDescriptor) {
    const method = descriptor.value;
    const cache = new OptimizedCacheManager({ ttl });

    descriptor.value = async function (...args: any[]) {
      const cacheKey = `${propertyName}_${JSON.stringify(args)}`;
      
      let result = cache.get(cacheKey);
      if (result !== null) {
        return result;
      }

      result = await method.apply(this, args);
      cache.set(cacheKey, result);
      return result;
    };

    return descriptor;
  };
}
