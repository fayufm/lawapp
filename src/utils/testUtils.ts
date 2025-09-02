import React from 'react';
import { render, RenderOptions } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import { AuthProvider } from '../contexts/AuthContext';
import { ThemeProvider } from '../contexts/ThemeContext';
import { ToastProvider } from '../contexts/ToastContext';

// 测试工具类型定义
interface CustomRenderOptions extends Omit<RenderOptions, 'wrapper'> {
  initialRoute?: string;
  navigationProps?: Record<string, unknown>;
  authState?: {
    user: any;
    isAuthenticated: boolean;
  };
}

// 创建测试包装器
const createTestWrapper = (options: CustomRenderOptions = {}) => {
  const { authState, navigationProps } = options;

  const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <NavigationContainer {...navigationProps}>
      <AuthProvider initialState={authState}>
        <ThemeProvider>
          <ToastProvider>
            {children}
          </ToastProvider>
        </ThemeProvider>
      </AuthProvider>
    </NavigationContainer>
  );

  return TestWrapper;
};

// 自定义渲染函数
export const renderWithProviders = (
  ui: React.ReactElement,
  options: CustomRenderOptions = {}
) => {
  const Wrapper = createTestWrapper(options);
  return render(ui, { wrapper: Wrapper, ...options });
};

// 性能测试工具
export class PerformanceTester {
  private static measurements: Array<{
    name: string;
    duration: number;
    timestamp: number;
  }> = [];

  // 测量组件渲染时间
  static async measureRenderTime(
    name: string,
    renderFn: () => Promise<void> | void
  ): Promise<number> {
    const startTime = performance.now();
    
    await renderFn();
    
    const endTime = performance.now();
    const duration = endTime - startTime;
    
    this.measurements.push({
      name,
      duration,
      timestamp: Date.now(),
    });

    return duration;
  }

  // 批量性能测试
  static async runPerformanceTests(tests: Array<{
    name: string;
    test: () => Promise<void> | void;
    expectedMaxTime?: number;
  }>): Promise<{
    results: Array<{ name: string; duration: number; passed: boolean }>;
    summary: { total: number; passed: number; failed: number };
  }> {
    const results = [];
    
    for (const test of tests) {
      const duration = await this.measureRenderTime(test.name, test.test);
      const passed = test.expectedMaxTime ? duration <= test.expectedMaxTime : true;
      
      results.push({
        name: test.name,
        duration,
        passed,
      });

      if (!passed) {
        console.warn(`❌ Performance test failed: ${test.name} took ${duration.toFixed(2)}ms (expected ≤ ${test.expectedMaxTime}ms)`);
      } else {
        console.log(`✅ Performance test passed: ${test.name} took ${duration.toFixed(2)}ms`);
      }
    }

    const summary = {
      total: results.length,
      passed: results.filter(r => r.passed).length,
      failed: results.filter(r => !r.passed).length,
    };

    return { results, summary };
  }

  // 获取性能报告
  static getPerformanceReport(): {
    totalTests: number;
    averageDuration: number;
    slowestTests: Array<{ name: string; duration: number }>;
  } {
    if (this.measurements.length === 0) {
      return {
        totalTests: 0,
        averageDuration: 0,
        slowestTests: [],
      };
    }

    const totalDuration = this.measurements.reduce((sum, m) => sum + m.duration, 0);
    const averageDuration = totalDuration / this.measurements.length;

    const slowestTests = [...this.measurements]
      .sort((a, b) => b.duration - a.duration)
      .slice(0, 10);

    return {
      totalTests: this.measurements.length,
      averageDuration,
      slowestTests,
    };
  }

  // 清除测量数据
  static clearMeasurements(): void {
    this.measurements = [];
  }
}

// 内存泄漏检测工具
export class MemoryLeakDetector {
  private static initialMemory: number | null = null;
  private static checkpoints: Array<{
    name: string;
    memory: number;
    timestamp: number;
  }> = [];

  // 开始内存监控
  static startMonitoring(): void {
    if (performance.memory) {
      this.initialMemory = performance.memory.usedJSHeapSize;
      this.checkpoints = [];
      console.log(`🔍 Memory monitoring started. Initial memory: ${Math.round(this.initialMemory / 1048576)}MB`);
    }
  }

  // 添加检查点
  static checkpoint(name: string): void {
    if (performance.memory) {
      const currentMemory = performance.memory.usedJSHeapSize;
      this.checkpoints.push({
        name,
        memory: currentMemory,
        timestamp: Date.now(),
      });

      const memoryMB = Math.round(currentMemory / 1048576);
      console.log(`📊 Memory checkpoint "${name}": ${memoryMB}MB`);
    }
  }

  // 检测内存泄漏
  static detectLeaks(): {
    hasLeaks: boolean;
    memoryGrowth: number;
    suspiciousCheckpoints: Array<{ name: string; growth: number }>;
  } {
    if (!this.initialMemory || this.checkpoints.length === 0) {
      return {
        hasLeaks: false,
        memoryGrowth: 0,
        suspiciousCheckpoints: [],
      };
    }

    const finalMemory = this.checkpoints[this.checkpoints.length - 1].memory;
    const memoryGrowth = finalMemory - this.initialMemory;
    const memoryGrowthMB = memoryGrowth / 1048576;

    // 检查可疑的内存增长点
    const suspiciousCheckpoints = [];
    for (let i = 1; i < this.checkpoints.length; i++) {
      const growth = this.checkpoints[i].memory - this.checkpoints[i - 1].memory;
      const growthMB = growth / 1048576;
      
      if (growthMB > 10) { // 超过10MB增长认为可疑
        suspiciousCheckpoints.push({
          name: this.checkpoints[i].name,
          growth: growthMB,
        });
      }
    }

    const hasLeaks = memoryGrowthMB > 50; // 超过50MB认为有内存泄漏

    if (hasLeaks) {
      console.warn(`🚨 Potential memory leak detected! Growth: ${memoryGrowthMB.toFixed(2)}MB`);
    }

    return {
      hasLeaks,
      memoryGrowth: memoryGrowthMB,
      suspiciousCheckpoints,
    };
  }

  // 生成内存报告
  static generateReport(): string {
    const leakInfo = this.detectLeaks();
    
    let report = '# Memory Usage Report\n\n';
    report += `**Initial Memory**: ${this.initialMemory ? Math.round(this.initialMemory / 1048576) : 'N/A'}MB\n`;
    report += `**Memory Growth**: ${leakInfo.memoryGrowth.toFixed(2)}MB\n`;
    report += `**Potential Leaks**: ${leakInfo.hasLeaks ? 'Yes ⚠️' : 'No ✅'}\n\n`;

    if (this.checkpoints.length > 0) {
      report += '## Memory Checkpoints\n\n';
      this.checkpoints.forEach(checkpoint => {
        const memoryMB = Math.round(checkpoint.memory / 1048576);
        report += `- **${checkpoint.name}**: ${memoryMB}MB\n`;
      });
    }

    if (leakInfo.suspiciousCheckpoints.length > 0) {
      report += '\n## Suspicious Memory Growth\n\n';
      leakInfo.suspiciousCheckpoints.forEach(checkpoint => {
        report += `- **${checkpoint.name}**: +${checkpoint.growth.toFixed(2)}MB\n`;
      });
    }

    return report;
  }
}

// 组件测试助手
export const createMockNavigation = () => ({
  navigate: jest.fn(),
  goBack: jest.fn(),
  reset: jest.fn(),
  setParams: jest.fn(),
  dispatch: jest.fn(),
  setOptions: jest.fn(),
  isFocused: jest.fn(() => true),
  canGoBack: jest.fn(() => false),
  getId: jest.fn(() => 'test-screen'),
  getParent: jest.fn(),
  getState: jest.fn(),
});

export const createMockRoute = (params: Record<string, unknown> = {}) => ({
  key: 'test-route',
  name: 'TestScreen',
  params,
});

// 异步测试工具
export const waitForAsync = (ms: number = 0): Promise<void> => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

// 模拟API响应
export const createMockApiResponse = <T>(data: T, delay: number = 100): Promise<T> => {
  return new Promise(resolve => {
    setTimeout(() => resolve(data), delay);
  });
};

// 错误边界测试组件
export class TestErrorBoundary extends React.Component<
  { children: React.ReactNode; onError?: (error: Error) => void },
  { hasError: boolean; error?: Error }
> {
  constructor(props: { children: React.ReactNode; onError?: (error: Error) => void }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Test Error Boundary caught an error:', error, errorInfo);
    this.props.onError?.(error);
  }

  render() {
    if (this.state.hasError) {
      return <div>Test Error: {this.state.error?.message}</div>;
    }

    return this.props.children;
  }
}
