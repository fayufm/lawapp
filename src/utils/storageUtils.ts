import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';

// 缓存项接口
interface CacheItem<T> {
  data: T;
  timestamp: number;
  ttl: number;
}

// 安全存储管理器
export class SecureStorageManager {
  private static instance: SecureStorageManager;

  private constructor() {}

  static getInstance(): SecureStorageManager {
    if (!SecureStorageManager.instance) {
      SecureStorageManager.instance = new SecureStorageManager();
    }
    return SecureStorageManager.instance;
  }

  // 存储敏感数据（如用户凭证）
  async setSecureItem(key: string, value: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(key, value);
    } catch (error) {
      console.error(`Failed to store secure item ${key}:`, error);
      throw new Error('存储失败');
    }
  }

  // 获取敏感数据
  async getSecureItem(key: string): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(key);
    } catch (error) {
      console.error(`Failed to get secure item ${key}:`, error);
      return null;
    }
  }

  // 删除敏感数据
  async deleteSecureItem(key: string): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(key);
    } catch (error) {
      console.error(`Failed to delete secure item ${key}:`, error);
    }
  }

  // 批量存储用户凭证
  async storeUserCredentials(credentials: {
    token?: string;
    refreshToken?: string;
    userId?: string;
    userType?: string;
  }): Promise<void> {
    const promises = [];
    
    if (credentials.token) {
      promises.push(this.setSecureItem('auth_token', credentials.token));
    }
    if (credentials.refreshToken) {
      promises.push(this.setSecureItem('refresh_token', credentials.refreshToken));
    }
    if (credentials.userId) {
      promises.push(this.setSecureItem('user_id', credentials.userId));
    }
    if (credentials.userType) {
      promises.push(this.setSecureItem('user_type', credentials.userType));
    }

    await Promise.all(promises);
  }

  // 获取用户凭证
  async getUserCredentials(): Promise<{
    token: string | null;
    refreshToken: string | null;
    userId: string | null;
    userType: string | null;
  }> {
    const [token, refreshToken, userId, userType] = await Promise.all([
      this.getSecureItem('auth_token'),
      this.getSecureItem('refresh_token'),
      this.getSecureItem('user_id'),
      this.getSecureItem('user_type'),
    ]);

    return { token, refreshToken, userId, userType };
  }

  // 清除所有用户凭证
  async clearUserCredentials(): Promise<void> {
    await Promise.all([
      this.deleteSecureItem('auth_token'),
      this.deleteSecureItem('refresh_token'),
      this.deleteSecureItem('user_id'),
      this.deleteSecureItem('user_type'),
    ]);
  }
}

// 本地存储管理器
export class LocalStorageManager {
  private static instance: LocalStorageManager;

  private constructor() {}

  static getInstance(): LocalStorageManager {
    if (!LocalStorageManager.instance) {
      LocalStorageManager.instance = new LocalStorageManager();
    }
    return LocalStorageManager.instance;
  }

  // 存储普通数据
  async setItem(key: string, value: any): Promise<void> {
    try {
      const serializedValue = JSON.stringify(value);
      await AsyncStorage.setItem(key, serializedValue);
    } catch (error) {
      console.error(`Failed to store item ${key}:`, error);
      throw new Error('存储失败');
    }
  }

  // 获取普通数据
  async getItem<T>(key: string): Promise<T | null> {
    try {
      const serializedValue = await AsyncStorage.getItem(key);
      if (serializedValue === null) {
        return null;
      }
      return JSON.parse(serializedValue) as T;
    } catch (error) {
      console.error(`Failed to get item ${key}:`, error);
      return null;
    }
  }

  // 删除数据
  async removeItem(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      console.error(`Failed to remove item ${key}:`, error);
    }
  }

  // 清除所有数据
  async clear(): Promise<void> {
    try {
      await AsyncStorage.clear();
    } catch (error) {
      console.error('Failed to clear storage:', error);
    }
  }

  // 获取所有键
  async getAllKeys(): Promise<readonly string[]> {
    try {
      return await AsyncStorage.getAllKeys();
    } catch (error) {
      console.error('Failed to get all keys:', error);
      return [];
    }
  }

  // 批量操作
  async setMultiple(keyValuePairs: Array<[string, unknown]>): Promise<void> {
    const pairs: [string, string][] = keyValuePairs.map(([key, value]) => [key, JSON.stringify(value)]);
    await AsyncStorage.multiSet(pairs);
  }

  async multiGet<T>(keys: string[]): Promise<Record<string, T | null>> {
    try {
      const keyValuePairs = await AsyncStorage.multiGet(keys);
      const result: Record<string, T | null> = {};

      keyValuePairs.forEach(([key, value]: [string, string | null]) => {
        try {
          result[key] = value ? JSON.parse(value) : null;
        } catch {
          result[key] = null;
        }
      });

      return result;
    } catch (error) {
      console.error('Failed to multi get:', error);
      return {};
    }
  }
}

// 缓存管理器
export class CacheManager {
  private static instance: CacheManager;
  private cache: Map<string, CacheItem<unknown>> = new Map();
  private storage: LocalStorageManager;

  private constructor() {
    this.storage = LocalStorageManager.getInstance();
    this.loadCacheFromStorage();
  }

  static getInstance(): CacheManager {
    if (!CacheManager.instance) {
      CacheManager.instance = new CacheManager();
    }
    return CacheManager.instance;
  }

  // 设置缓存
  async set<T>(key: string, data: T, ttl: number = 300000): Promise<void> {
    const cacheItem = {
      data,
      timestamp: Date.now(),
      ttl,
    };

    this.cache.set(key, cacheItem);
    
    // 持久化到本地存储
    await this.storage.setItem(`cache_${key}`, cacheItem);
  }

  // 获取缓存
  async get<T>(key: string): Promise<T | null> {
    let cacheItem = this.cache.get(key);

    // 如果内存中没有，尝试从本地存储加载
    if (!cacheItem) {
      const storedItem = await this.storage.getItem<CacheItem<T>>(`cache_${key}`);
      if (storedItem) {
        cacheItem = storedItem;
        this.cache.set(key, cacheItem);
      }
    }

    if (!cacheItem) {
      return null;
    }

    // 检查是否过期
    if (Date.now() - cacheItem.timestamp > cacheItem.ttl) {
      this.cache.delete(key);
      await this.storage.removeItem(`cache_${key}`);
      return null;
    }

    return cacheItem.data as T;
  }

  // 检查缓存是否存在且有效
  async has(key: string): Promise<boolean> {
    const data = await this.get(key);
    return data !== null;
  }

  // 删除缓存
  async remove(key: string): Promise<void> {
    this.cache.delete(key);
    await this.storage.removeItem(`cache_${key}`);
  }

  // 清除所有缓存
  async clear(): Promise<void> {
    const keys = Array.from(this.cache.keys());
    this.cache.clear();

    // 清除本地存储中的缓存
    const storageKeys = await this.storage.getAllKeys();
    const cacheKeys = storageKeys.filter(key => key.startsWith('cache_'));
    
    await Promise.all(cacheKeys.map(key => this.storage.removeItem(key)));
  }

  // 清理过期缓存
  async cleanup(): Promise<void> {
    const now = Date.now();
    const expiredKeys: string[] = [];

    for (const [key, item] of this.cache.entries()) {
      if (now - item.timestamp > item.ttl) {
        expiredKeys.push(key);
      }
    }

    await Promise.all(expiredKeys.map(key => this.remove(key)));
  }

  // 从本地存储加载缓存
  private async loadCacheFromStorage(): Promise<void> {
    try {
      const keys = await this.storage.getAllKeys();
      const cacheKeys = keys.filter(key => key.startsWith('cache_'));

      for (const storageKey of cacheKeys) {
        const cacheKey = storageKey.replace('cache_', '');
        const cacheItem = await this.storage.getItem<{ data: any; timestamp: number; ttl: number }>(storageKey);
        
        if (cacheItem) {
          this.cache.set(cacheKey, cacheItem);
        }
      }

      // 启动定期清理
      setInterval(() => {
        this.cleanup();
      }, 60000); // 每分钟清理一次
    } catch (error) {
      console.error('Failed to load cache from storage:', error);
    }
  }
}

// 数据持久化工具
export class DataPersistence {
  private static instance: DataPersistence;
  private secureStorage: SecureStorageManager;
  private localStorage: LocalStorageManager;
  private cache: CacheManager;

  private constructor() {
    this.secureStorage = SecureStorageManager.getInstance();
    this.localStorage = LocalStorageManager.getInstance();
    this.cache = CacheManager.getInstance();
  }

  static getInstance(): DataPersistence {
    if (!DataPersistence.instance) {
      DataPersistence.instance = new DataPersistence();
    }
    return DataPersistence.instance;
  }

  // 存储用户数据
  async storeUserData(userData: any): Promise<void> {
    const { password, token, ...publicData } = userData;

    // 敏感数据存储到安全存储
    if (token) {
      await this.secureStorage.setSecureItem('user_token', token);
    }

    // 公开数据存储到普通存储
    await this.localStorage.setItem('user_profile', publicData);
  }

  // 获取用户数据
  async getUserData(): Promise<any> {
    const [token, profile] = await Promise.all([
      this.secureStorage.getSecureItem('user_token'),
      this.localStorage.getItem('user_profile'),
    ]);

    return {
      ...(profile || {}),
      token,
    };
  }

  // 存储应用设置
  async storeAppSettings(settings: any): Promise<void> {
    await this.localStorage.setItem('app_settings', settings);
  }

  // 获取应用设置
  async getAppSettings(): Promise<any> {
    return await this.localStorage.getItem('app_settings');
  }

  // 存储搜索历史
  async storeSearchHistory(query: string): Promise<void> {
    const history = await this.getSearchHistory();
    const updatedHistory = [query, ...history.filter(h => h !== query)].slice(0, 10);
    await this.localStorage.setItem('search_history', updatedHistory);
  }

  // 获取搜索历史
  async getSearchHistory(): Promise<string[]> {
    return (await this.localStorage.getItem<string[]>('search_history')) || [];
  }

  // 清除搜索历史
  async clearSearchHistory(): Promise<void> {
    await this.localStorage.removeItem('search_history');
  }

  // 存储收藏的律师
  async storeFavoriteLawyers(lawyerIds: string[]): Promise<void> {
    await this.localStorage.setItem('favorite_lawyers', lawyerIds);
  }

  // 获取收藏的律师
  async getFavoriteLawyers(): Promise<string[]> {
    return (await this.localStorage.getItem<string[]>('favorite_lawyers')) || [];
  }

  // 添加收藏律师
  async addFavoriteLawyer(lawyerId: string): Promise<void> {
    const favorites = await this.getFavoriteLawyers();
    if (!favorites.includes(lawyerId)) {
      favorites.push(lawyerId);
      await this.storeFavoriteLawyers(favorites);
    }
  }

  // 移除收藏律师
  async removeFavoriteLawyer(lawyerId: string): Promise<void> {
    const favorites = await this.getFavoriteLawyers();
    const updated = favorites.filter(id => id !== lawyerId);
    await this.storeFavoriteLawyers(updated);
  }

  // 存储通知设置
  async saveNotificationSettings(settings: any): Promise<void> {
    await this.localStorage.setItem('notification_settings', settings);
  }

  // 获取通知设置
  async getNotificationSettings(): Promise<any> {
    return await this.localStorage.getItem('notification_settings');
  }

  // 清除所有数据
  async clearAllData(): Promise<void> {
    await Promise.all([
      this.secureStorage.clearUserCredentials(),
      this.localStorage.clear(),
      this.cache.clear(),
    ]);
  }
}
