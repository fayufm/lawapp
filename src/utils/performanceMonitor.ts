import { useEffect, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// 性能指标接口
interface PerformanceMetrics {
  componentName: string;
  renderTime: number;
  timestamp: number;
  memoryUsage?: number;
  props?: Record<string, unknown>;
}

interface MemoryInfo {
  used: number;
  total: number;
  limit: number;
}

// 性能监控类
export class PerformanceMonitor {
  private static instance: PerformanceMonitor;
  private metrics: PerformanceMetrics[] = [];
  private memoryCheckInterval: NodeJS.Timeout | null = null;
  private readonly MAX_METRICS = 1000;
  private readonly STORAGE_KEY = 'performance_metrics';

  private constructor() {
    this.startMemoryMonitoring();
  }

  static getInstance(): PerformanceMonitor {
    if (!PerformanceMonitor.instance) {
      PerformanceMonitor.instance = new PerformanceMonitor();
    }
    return PerformanceMonitor.instance;
  }

  // 记录组件渲染性能
  recordRenderTime(componentName: string, renderTime: number, props?: Record<string, unknown>): void {
    const metric: PerformanceMetrics = {
      componentName,
      renderTime,
      timestamp: Date.now(),
      props,
    };

    // 添加内存使用信息
    if (performance.memory) {
      metric.memoryUsage = Math.round(performance.memory.usedJSHeapSize / 1048576);
    }

    this.metrics.push(metric);

    // 保持最大数量限制
    if (this.metrics.length > this.MAX_METRICS) {
      this.metrics = this.metrics.slice(-this.MAX_METRICS);
    }

    // 警告慢渲染
    if (renderTime > 16) {
      console.warn(`🐌 Slow render detected: ${componentName} took ${renderTime.toFixed(2)}ms`);
    }

    // 定期持久化数据
    if (this.metrics.length % 50 === 0) {
      this.persistMetrics();
    }
  }

  // 开始内存监控
  private startMemoryMonitoring(): void {
    this.memoryCheckInterval = setInterval(() => {
      if (performance.memory) {
        const memoryInfo: MemoryInfo = {
          used: Math.round(performance.memory.usedJSHeapSize / 1048576),
          total: Math.round(performance.memory.totalJSHeapSize / 1048576),
          limit: Math.round(performance.memory.jsHeapSizeLimit / 1048576),
        };

        // 内存使用超过80%时警告
        if (memoryInfo.used > memoryInfo.limit * 0.8) {
          console.warn('⚠️ High memory usage detected:', memoryInfo);
        }

        // 记录内存峰值
        if (memoryInfo.used > 150) {
          console.error('🚨 Memory usage exceeded 150MB:', memoryInfo);
        }
      }
    }, 10000); // 每10秒检查一次
  }

  // 停止监控
  stopMonitoring(): void {
    if (this.memoryCheckInterval) {
      clearInterval(this.memoryCheckInterval);
      this.memoryCheckInterval = null;
    }
  }

  // 获取性能报告
  getPerformanceReport(): {
    totalMetrics: number;
    averageRenderTime: number;
    slowestComponents: Array<{ name: string; avgTime: number; count: number }>;
    memoryTrend: number[];
  } {
    if (this.metrics.length === 0) {
      return {
        totalMetrics: 0,
        averageRenderTime: 0,
        slowestComponents: [],
        memoryTrend: [],
      };
    }

    // 计算平均渲染时间
    const totalRenderTime = this.metrics.reduce((sum, metric) => sum + metric.renderTime, 0);
    const averageRenderTime = totalRenderTime / this.metrics.length;

    // 按组件分组统计
    const componentStats = new Map<string, { totalTime: number; count: number }>();
    
    this.metrics.forEach(metric => {
      const existing = componentStats.get(metric.componentName) || { totalTime: 0, count: 0 };
      componentStats.set(metric.componentName, {
        totalTime: existing.totalTime + metric.renderTime,
        count: existing.count + 1,
      });
    });

    // 找出最慢的组件
    const slowestComponents = Array.from(componentStats.entries())
      .map(([name, stats]) => ({
        name,
        avgTime: stats.totalTime / stats.count,
        count: stats.count,
      }))
      .sort((a, b) => b.avgTime - a.avgTime)
      .slice(0, 10);

    // 内存使用趋势
    const memoryTrend = this.metrics
      .filter(metric => metric.memoryUsage !== undefined)
      .slice(-50)
      .map(metric => metric.memoryUsage!);

    return {
      totalMetrics: this.metrics.length,
      averageRenderTime,
      slowestComponents,
      memoryTrend,
    };
  }

  // 持久化指标数据
  private async persistMetrics(): Promise<void> {
    try {
      const recentMetrics = this.metrics.slice(-500); // 只保存最近500条
      await AsyncStorage.setItem(this.STORAGE_KEY, JSON.stringify(recentMetrics));
    } catch (error) {
      console.error('Failed to persist performance metrics:', error);
    }
  }

  // 加载持久化数据
  async loadMetrics(): Promise<void> {
    try {
      const stored = await AsyncStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        this.metrics = JSON.parse(stored);
      }
    } catch (error) {
      console.error('Failed to load performance metrics:', error);
    }
  }

  // 清除所有指标
  clearMetrics(): void {
    this.metrics = [];
    AsyncStorage.removeItem(this.STORAGE_KEY);
  }

  // 导出性能数据
  exportMetrics(): string {
    const report = this.getPerformanceReport();
    return JSON.stringify({
      timestamp: new Date().toISOString(),
      report,
      rawMetrics: this.metrics.slice(-100), // 最近100条原始数据
    }, null, 2);
  }
}

// React Hook for performance monitoring
export const usePerformanceMonitor = (componentName: string, props?: Record<string, unknown>) => {
  const startTimeRef = useRef<number>();
  const monitor = PerformanceMonitor.getInstance();

  useEffect(() => {
    startTimeRef.current = performance.now();
    
    return () => {
      if (startTimeRef.current) {
        const renderTime = performance.now() - startTimeRef.current;
        monitor.recordRenderTime(componentName, renderTime, props);
      }
    };
  });

  return monitor;
};

// 组件性能装饰器
export function withPerformanceMonitoring<T extends Record<string, unknown>>(
  WrappedComponent: React.ComponentType<T>,
  componentName?: string
) {
  const displayName = componentName || WrappedComponent.displayName || WrappedComponent.name || 'Component';
  
  const MonitoredComponent: React.FC<T> = (props) => {
    usePerformanceMonitor(displayName, props as Record<string, unknown>);
    return <WrappedComponent {...props} />;
  };

  MonitoredComponent.displayName = `withPerformanceMonitoring(${displayName})`;
  return MonitoredComponent;
}

// 网络请求性能监控
export class NetworkPerformanceMonitor {
  private static requests: Array<{
    url: string;
    method: string;
    duration: number;
    status: number;
    timestamp: number;
  }> = [];

  static recordRequest(
    url: string,
    method: string,
    duration: number,
    status: number
  ): void {
    this.requests.push({
      url,
      method,
      duration,
      status,
      timestamp: Date.now(),
    });

    // 保持最近1000个请求
    if (this.requests.length > 1000) {
      this.requests = this.requests.slice(-1000);
    }

    // 警告慢请求
    if (duration > 5000) {
      console.warn(`🐌 Slow network request: ${method} ${url} took ${duration}ms`);
    }
  }

  static getNetworkReport(): {
    totalRequests: number;
    averageResponseTime: number;
    slowestRequests: Array<{ url: string; method: string; duration: number }>;
    errorRate: number;
  } {
    if (this.requests.length === 0) {
      return {
        totalRequests: 0,
        averageResponseTime: 0,
        slowestRequests: [],
        errorRate: 0,
      };
    }

    const totalDuration = this.requests.reduce((sum, req) => sum + req.duration, 0);
    const averageResponseTime = totalDuration / this.requests.length;

    const slowestRequests = [...this.requests]
      .sort((a, b) => b.duration - a.duration)
      .slice(0, 10)
      .map(req => ({
        url: req.url,
        method: req.method,
        duration: req.duration,
      }));

    const errorCount = this.requests.filter(req => req.status >= 400).length;
    const errorRate = (errorCount / this.requests.length) * 100;

    return {
      totalRequests: this.requests.length,
      averageResponseTime,
      slowestRequests,
      errorRate,
    };
  }
}

// 启动性能监控
export const startPerformanceMonitoring = (): PerformanceMonitor => {
  const monitor = PerformanceMonitor.getInstance();
  monitor.loadMetrics();
  return monitor;
};
