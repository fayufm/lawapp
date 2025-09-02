import React from 'react';
import { Alert } from 'react-native';

// 网络状态管理工具
export class NetworkManager {
  private static instance: NetworkManager;
  private isConnected: boolean = true;
  private listeners: ((isConnected: boolean) => void)[] = [];

  private constructor() {
    this.initNetworkListener();
  }

  static getInstance(): NetworkManager {
    if (!NetworkManager.instance) {
      NetworkManager.instance = new NetworkManager();
    }
    return NetworkManager.instance;
  }

  private async initNetworkListener() {
    try {
      // 模拟网络状态检查
      this.isConnected = true;
      
      // 定期检查网络状态（简化实现）
      setInterval(async () => {
        const wasConnected = this.isConnected;
        // 这里可以添加实际的网络检查逻辑
        // 目前保持连接状态为true
        
        if (wasConnected !== this.isConnected) {
          this.listeners.forEach(listener => listener(this.isConnected));
        }
      }, 5000);
    } catch (error) {
      console.error('Network listener initialization failed:', error);
    }
  }

  getConnectionStatus(): boolean {
    return this.isConnected;
  }

  addListener(listener: (isConnected: boolean) => void): () => void {
    this.listeners.push(listener);
    
    // 返回取消监听的函数
    return () => {
      const index = this.listeners.indexOf(listener);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  async checkConnection(): Promise<boolean> {
    try {
      // 模拟网络检查
      this.isConnected = true;
      return this.isConnected;
    } catch (error) {
      console.error('Network check failed:', error);
      return false;
    }
  }
}

// 网络请求重试工具
export const withRetry = async <T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  delay: number = 1000
): Promise<T> => {
  let lastError: Error;

  for (let i = 0; i <= maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      
      if (i === maxRetries) {
        throw lastError;
      }

      // 检查是否为网络错误
      if (error instanceof Error && error.message.includes('Network')) {
        const networkManager = NetworkManager.getInstance();
        const isConnected = await networkManager.checkConnection();
        
        if (!isConnected) {
          throw new Error('网络连接不可用');
        }
      }

      // 等待后重试
      await new Promise(resolve => setTimeout(resolve, delay * (i + 1)));
    }
  }

  throw lastError!;
};

// 离线数据缓存工具
export class OfflineCache {
  private static instance: OfflineCache;
  private cache: Map<string, { data: any; timestamp: number; ttl: number }> = new Map();

  private constructor() {}

  static getInstance(): OfflineCache {
    if (!OfflineCache.instance) {
      OfflineCache.instance = new OfflineCache();
    }
    return OfflineCache.instance;
  }

  set(key: string, data: any, ttl: number = 300000): void { // 默认5分钟TTL
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl
    });
  }

  get(key: string): any | null {
    const item = this.cache.get(key);
    
    if (!item) {
      return null;
    }

    // 检查是否过期
    if (Date.now() - item.timestamp > item.ttl) {
      this.cache.delete(key);
      return null;
    }

    return item.data;
  }

  has(key: string): boolean {
    const item = this.cache.get(key);
    
    if (!item) {
      return false;
    }

    // 检查是否过期
    if (Date.now() - item.timestamp > item.ttl) {
      this.cache.delete(key);
      return false;
    }

    return true;
  }

  clear(): void {
    this.cache.clear();
  }

  remove(key: string): void {
    this.cache.delete(key);
  }
}

// 网络状态Hook
export const useNetworkStatus = () => {
  const [isConnected, setIsConnected] = React.useState(true);

  React.useEffect(() => {
    const networkManager = NetworkManager.getInstance();
    setIsConnected(networkManager.getConnectionStatus());

    const unsubscribe = networkManager.addListener(setIsConnected);
    return unsubscribe;
  }, []);

  return isConnected;
};
