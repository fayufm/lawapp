// 详细错误日志系统
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

export interface ErrorLog {
  id: string;
  timestamp: Date;
  error: {
    name: string;
    message: string;
    stack?: string;
  };
  context: {
    screen?: string;
    action?: string;
    userId?: string;
    platform: string;
    version: string;
  };
  deviceInfo: {
    platform: string;
    version: string;
    model?: string;
  };
  networkInfo: {
    isConnected: boolean;
    connectionType?: string;
  };
}

class ErrorLogger {
  private static instance: ErrorLogger;
  private logs: ErrorLog[] = [];
  private maxLogs = 100;

  static getInstance(): ErrorLogger {
    if (!ErrorLogger.instance) {
      ErrorLogger.instance = new ErrorLogger();
    }
    return ErrorLogger.instance;
  }

  async logError(
    error: Error,
    context: {
      screen?: string;
      action?: string;
      userId?: string;
    } = {}
  ): Promise<void> {
    const errorLog: ErrorLog = {
      id: `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
      error: {
        name: error.name,
        message: error.message,
        stack: error.stack,
      },
      context: {
        ...context,
        platform: Platform.OS,
        version: '1.0.0',
      },
      deviceInfo: {
        platform: Platform.OS,
        version: Platform.Version.toString(),
      },
      networkInfo: {
        isConnected: true, // 将通过NetworkManager更新
      },
    };

    // 添加到内存日志
    this.logs.unshift(errorLog);
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(0, this.maxLogs);
    }

    // 保存到本地存储
    try {
      await AsyncStorage.setItem('error_logs', JSON.stringify(this.logs));
    } catch (storageError) {
      console.warn('Failed to save error log to storage:', storageError);
    }

    // 控制台输出详细信息
    console.group(`🚨 ERROR LOG [${errorLog.id}]`);
    console.log('📅 Time:', errorLog.timestamp.toISOString());
    console.log('📱 Platform:', errorLog.deviceInfo.platform);
    console.log('📍 Context:', errorLog.context);
    console.log('❌ Error:', errorLog.error);
    if (errorLog.error.stack) {
      console.log('📋 Stack Trace:');
      console.log(errorLog.error.stack);
    }
    console.groupEnd();

    // 特殊处理特定错误类型
    if (error.message.includes('java.io.IOException')) {
      this.handleIOException(errorLog);
    }
    if (error.message.includes('Failed to download')) {
      this.handleDownloadError(errorLog);
    }
    if (error.message.includes('remote update')) {
      this.handleUpdateError(errorLog);
    }
  }

  private handleIOException(errorLog: ErrorLog): void {
    console.group('🔍 IO EXCEPTION ANALYSIS');
    console.log('Possible causes:');
    console.log('- Network permissions missing');
    console.log('- Network connectivity issues');
    console.log('- Server unavailable');
    console.log('- Firewall blocking requests');
    console.groupEnd();
  }

  private handleDownloadError(errorLog: ErrorLog): void {
    console.group('🔍 DOWNLOAD ERROR ANALYSIS');
    console.log('Possible causes:');
    console.log('- Expo Updates configuration issue');
    console.log('- CDN server problems');
    console.log('- Network timeout');
    console.log('- Invalid update URL');
    console.groupEnd();
  }

  private handleUpdateError(errorLog: ErrorLog): void {
    console.group('🔍 UPDATE ERROR ANALYSIS');
    console.log('Possible causes:');
    console.log('- expo-updates not properly configured');
    console.log('- Update server unreachable');
    console.log('- Manifest file issues');
    console.log('- Cache corruption');
    console.groupEnd();
  }

  async getLogs(): Promise<ErrorLog[]> {
    try {
      const stored = await AsyncStorage.getItem('error_logs');
      if (stored) {
        this.logs = JSON.parse(stored);
      }
    } catch (error) {
      console.warn('Failed to load error logs:', error);
    }
    return this.logs;
  }

  async clearLogs(): Promise<void> {
    this.logs = [];
    try {
      await AsyncStorage.removeItem('error_logs');
    } catch (error) {
      console.warn('Failed to clear error logs:', error);
    }
  }

  async exportLogs(): Promise<string> {
    const logs = await this.getLogs();
    return JSON.stringify(logs, null, 2);
  }

  // 获取特定类型的错误统计
  getErrorStats(): {
    total: number;
    byType: Record<string, number>;
    recent: ErrorLog[];
  } {
    const byType: Record<string, number> = {};
    
    this.logs.forEach(log => {
      const type = log.error.name;
      byType[type] = (byType[type] || 0) + 1;
    });

    const recent = this.logs
      .filter(log => {
        const hourAgo = new Date(Date.now() - 60 * 60 * 1000);
        return new Date(log.timestamp) > hourAgo;
      })
      .slice(0, 10);

    return {
      total: this.logs.length,
      byType,
      recent,
    };
  }
}

export const errorLogger = ErrorLogger.getInstance();

// 全局错误处理器
export const setupGlobalErrorHandler = () => {
  // JavaScript错误
  const originalHandler = ErrorUtils.getGlobalHandler();
  ErrorUtils.setGlobalHandler((error, isFatal) => {
    errorLogger.logError(error, {
      action: 'global_js_error',
      screen: 'unknown',
    });
    
    if (originalHandler) {
      originalHandler(error, isFatal);
    }
  });

  // Promise rejection
  const originalRejectionHandler = require('react-native/Libraries/Core/ExceptionsManager').handleException;
  require('react-native/Libraries/Core/ExceptionsManager').handleException = (error: Error, isFatal: boolean) => {
    errorLogger.logError(error, {
      action: 'unhandled_promise_rejection',
      screen: 'unknown',
    });
    
    originalRejectionHandler(error, isFatal);
  };

  console.log('✅ Global error handlers setup complete');
};

// 网络错误专用日志
export const logNetworkError = async (
  url: string,
  method: string,
  error: Error,
  context?: any
) => {
  const networkError = new Error(`Network request failed: ${method} ${url}`);
  networkError.name = 'NetworkError';
  networkError.stack = error.stack;

  await errorLogger.logError(networkError, {
    action: 'network_request',
    screen: context?.screen || 'unknown',
  });

  console.group('🌐 NETWORK ERROR DETAILS');
  console.log('URL:', url);
  console.log('Method:', method);
  console.log('Original Error:', error.message);
  console.log('Context:', context);
  console.groupEnd();
};

// Expo Updates专用错误日志
export const logExpoUpdateError = async (error: Error, phase: string) => {
  const updateError = new Error(`Expo Update Error in ${phase}: ${error.message}`);
  updateError.name = 'ExpoUpdateError';
  updateError.stack = error.stack;

  await errorLogger.logError(updateError, {
    action: 'expo_update',
    screen: 'app_startup',
  });

  console.group('📱 EXPO UPDATE ERROR');
  console.log('Phase:', phase);
  console.log('Error:', error.message);
  console.log('Recommendations:');
  console.log('1. Check expo-updates configuration');
  console.log('2. Verify network connectivity');
  console.log('3. Check app.json updates settings');
  console.log('4. Clear Expo cache');
  console.groupEnd();
};
