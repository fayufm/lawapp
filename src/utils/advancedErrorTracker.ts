/**
 * 高级错误追踪器 - 获取详细的错误信息和堆栈跟踪
 */

import { Platform } from 'react-native';
// import AsyncStorage from '@react-native-async-storage/async-storage';

interface DetailedErrorInfo {
  id: string;
  timestamp: number;
  error: {
    name: string;
    message: string;
    stack?: string;
    cause?: any;
  };
  context: {
    platform: string;
    version: string;
    screen?: string;
    action?: string;
    userAgent?: string;
  };
  systemInfo: {
    memory?: any;
    network?: any;
    permissions?: any;
  };
  callStack: string[];
  sourceMap?: {
    file?: string;
    line?: number;
    column?: number;
  };
  relatedErrors: string[];
}

class AdvancedErrorTracker {
  private errorHistory: DetailedErrorInfo[] = [];
  private maxHistorySize = 100;
  private isTracking = true;

  constructor() {
    this.setupAdvancedTracking();
    this.loadErrorHistory();
  }

  private setupAdvancedTracking() {
    // 增强的错误捕获
    const originalError = console.error;
    console.error = (...args) => {
      this.captureDetailedError(new Error(args.join(' ')), {
        source: 'console.error',
        arguments: args
      });
      originalError.apply(console, args);
    };

    // 捕获未处理的 Promise rejections (仅在 Web 环境中)
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.addEventListener) {
      window.addEventListener('unhandledrejection', (event) => {
        this.captureDetailedError(
          new Error(`Unhandled Promise Rejection: ${event.reason}`),
          { source: 'unhandledrejection', event }
        );
      });
    }

    // React Native 特定的错误捕获
    if (Platform.OS !== 'web') {
      try {
        // 静态导入替代动态require
        const { ErrorUtils } = require('react-native');
        
        // 检查 ErrorUtils 是否存在且有 getGlobalHandler 方法
        if (ErrorUtils && typeof ErrorUtils.getGlobalHandler === 'function') {
          const originalHandler = ErrorUtils.getGlobalHandler();
          
          ErrorUtils.setGlobalErrorHandler((error: Error, isFatal: boolean) => {
            this.captureDetailedError(error, {
              source: 'react-native-global',
              isFatal,
              platform: Platform.OS
            });
            
            if (originalHandler) {
              originalHandler(error, isFatal);
            }
          });
        } else {
          console.warn('ErrorUtils.getGlobalHandler not available');
        }
      } catch (requireError) {
        console.warn('Failed to setup React Native error handler:', requireError);
      }
    }
  }

  async captureDetailedError(error: Error, additionalContext: any = {}) {
    if (!this.isTracking) return;

    try {
      const errorInfo: DetailedErrorInfo = {
        id: this.generateErrorId(),
        timestamp: Date.now(),
        error: {
          name: error.name || 'Unknown',
          message: error.message || 'No message',
          stack: error.stack,
          cause: error.cause
        },
        context: {
          platform: Platform.OS,
          version: Platform.Version?.toString() || 'unknown',
          screen: additionalContext.screen,
          action: additionalContext.action,
          userAgent: this.getUserAgent()
        },
        systemInfo: await this.getSystemInfo(),
        callStack: this.parseCallStack(error.stack),
        sourceMap: this.parseSourceMap(error.stack),
        relatedErrors: this.findRelatedErrors(error.message)
      };

      // 特殊处理 IOException
      if (this.isIOException(error)) {
        errorInfo.context.action = 'IOException_detected';
        await this.analyzeIOException(errorInfo, additionalContext);
      }

      this.errorHistory.unshift(errorInfo);
      this.trimHistory();
      await this.saveErrorHistory();

      // 实时输出详细错误信息
      this.logDetailedError(errorInfo);

    } catch (trackingError) {
      console.error('Error tracking failed:', trackingError);
    }
  }

  private isIOException(error: Error): boolean {
    return error.message.includes('java.io.IOException') ||
           error.message.includes('Failed to download remote update') ||
           error.message.includes('IOException') ||
           error.name === 'IOException';
  }

  private async analyzeIOException(errorInfo: DetailedErrorInfo, context: any) {
    console.group('🔍 DETAILED IOEXCEPTION ANALYSIS');
    
    // 分析错误来源
    const stackAnalysis = this.analyzeStackTrace(errorInfo.error.stack);
    console.log('📍 Error Origin Analysis:', stackAnalysis);
    
    // 检查网络状态
    const networkInfo = await this.getNetworkInfo();
    console.log('🌐 Network Status:', networkInfo);
    
    // 检查 Expo 相关模块
    const expoModules = this.checkExpoModules();
    console.log('📦 Expo Modules:', expoModules);
    
    // 分析调用链
    console.log('📞 Call Stack Analysis:');
    errorInfo.callStack.forEach((call, index) => {
      console.log(`  ${index + 1}. ${call}`);
    });
    
    // 检查相关错误
    if (errorInfo.relatedErrors.length > 0) {
      console.log('🔗 Related Errors:', errorInfo.relatedErrors);
    }
    
    console.groupEnd();
  }

  private analyzeStackTrace(stack?: string): any {
    if (!stack) return { analysis: 'No stack trace available' };
    
    const lines = stack.split('\n');
    const analysis = {
      totalLines: lines.length,
      expoReferences: lines.filter(line => line.includes('expo')).length,
      updateReferences: lines.filter(line => line.includes('update')).length,
      nativeReferences: lines.filter(line => line.includes('native')).length,
      firstErrorLocation: lines[1] || 'Unknown',
      suspiciousLines: lines.filter(line => 
        line.includes('expo-updates') || 
        line.includes('Updates') ||
        line.includes('download') ||
        line.includes('manifest')
      )
    };
    
    return analysis;
  }

  private async getNetworkInfo(): Promise<any> {
    try {
      if (Platform.OS !== 'web') {
        // 禁用NetInfo以避免require错误
        return {
          isConnected: true,
          type: 'unknown',
          isInternetReachable: true,
          details: 'disabled'
        };
      }
      return { status: 'web_platform' };
    } catch (error) {
      return { error: 'Failed to get network info' };
    }
  }

  private checkExpoModules(): any {
    const modules = {
      expoUpdates: this.checkModule('expo-updates'),
      expoConstants: this.checkModule('expo-constants'),
      expoApplication: this.checkModule('expo-application'),
      reactNative: this.checkModule('react-native')
    };
    
    return modules;
  }

  private checkModule(moduleName: string): any {
    try {
      // 在 React Native 环境中，禁用动态 require 调用
      // 直接返回模块不可用状态，避免编译错误
      return {
        available: false,
        version: 'disabled',
        hasUpdates: false,
        error: 'Dynamic require disabled for React Native compatibility'
      };
    } catch (error) {
      return {
        available: false,
        error: error instanceof Error ? error.message : String(error)
      };
    }
  }

  private parseCallStack(stack?: string): string[] {
    if (!stack) return [];
    
    return stack
      .split('\n')
      .slice(1) // 移除第一行（错误消息）
      .map(line => line.trim())
      .filter(line => line.length > 0)
      .slice(0, 10); // 只保留前10个调用
  }

  private parseSourceMap(stack?: string): any {
    if (!stack) return {};
    
    const match = stack.match(/at (.+):(\d+):(\d+)/);
    if (match) {
      return {
        file: match[1],
        line: parseInt(match[2]),
        column: parseInt(match[3]),
        source: match[1]
      };
    }
    
    return {};
  }

  private findRelatedErrors(message: string): string[] {
    const related = this.errorHistory
      .filter(error => 
        error.error.message.includes('IOException') ||
        error.error.message.includes('download') ||
        error.error.message.includes('update')
      )
      .slice(0, 5)
      .map(error => `${error.timestamp}: ${error.error.message.substring(0, 50)}...`);
    
    return related;
  }

  private async getSystemInfo(): Promise<any> {
    try {
      const info: any = {
        platform: Platform.OS,
        version: Platform.Version
      };
      
      if (Platform.OS !== 'web') {
        // 禁用DeviceInfo以避免require错误
        info.deviceInfo = {
          brand: 'unknown',
          model: 'unknown',
          systemVersion: 'unknown'
        };
      }
      
      return info;
    } catch (error) {
      return { error: 'Failed to get system info' };
    }
  }

  private getUserAgent(): string {
    if (typeof navigator !== 'undefined') {
      return navigator.userAgent;
    }
    return `${Platform.OS}/${Platform.Version}`;
  }

  private generateErrorId(): string {
    return `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private trimHistory() {
    if (this.errorHistory.length > this.maxHistorySize) {
      this.errorHistory = this.errorHistory.slice(0, this.maxHistorySize);
    }
  }

  private async saveErrorHistory() {
    try {
      console.log('Error logged:', this.errorHistory);
    } catch (error) {
      console.warn('Failed to store error log:', error);
    }
  }

  private async loadErrorHistory() {
    try {
      // const history = await AsyncStorage.getItem('error_logs');
      // if (history) {
      //   this.errorHistory = JSON.parse(history);
      // }
    } catch (error) {
      console.error('Failed to load error history:', error);
    }
  }

  private logDetailedError(errorInfo: DetailedErrorInfo) {
    console.group(`🚨 DETAILED ERROR: ${errorInfo.error.name}`);
    console.log('🆔 ID:', errorInfo.id);
    console.log('⏰ Time:', new Date(errorInfo.timestamp).toLocaleString());
    console.log('💬 Message:', errorInfo.error.message);
    console.log('🖥️ Platform:', errorInfo.context.platform);
    console.log('📱 Version:', errorInfo.context.version);
    
    if (errorInfo.context.screen) {
      console.log('📺 Screen:', errorInfo.context.screen);
    }
    
    if (errorInfo.sourceMap) {
      const line = errorInfo.sourceMap.line || 0;
      const column = errorInfo.sourceMap.column || 0;
      const source = (errorInfo.sourceMap as any)?.source || 'unknown';
      console.log('📄 Source:', `${source}:${line}:${column}`);
    }
    
    if (errorInfo.callStack.length > 0) {
      console.log('📞 Call Stack:');
      errorInfo.callStack.slice(0, 5).forEach((call, index) => {
        console.log(`  ${index + 1}. ${call}`);
      });
    }
    
    console.groupEnd();
  }

  // 公共方法
  getErrorHistory(): DetailedErrorInfo[] {
    return [...this.errorHistory];
  }

  getIOExceptionHistory(): DetailedErrorInfo[] {
    return this.errorHistory.filter(error => this.isIOException(error.error as Error));
  }

  async exportErrorReport(): Promise<string> {
    const report = {
      timestamp: new Date().toISOString(),
      platform: Platform.OS,
      totalErrors: this.errorHistory.length,
      ioExceptions: this.getIOExceptionHistory().length,
      recentErrors: this.errorHistory.slice(0, 10),
      systemInfo: await this.getSystemInfo()
    };
    
    return JSON.stringify(report, null, 2);
  }

  clearHistory() {
    this.errorHistory = [];
    // AsyncStorage.removeItem('advanced_error_history');
  }

  setTracking(enabled: boolean) {
    this.isTracking = enabled;
  }
}

export const advancedErrorTracker = new AdvancedErrorTracker();
export default advancedErrorTracker;
