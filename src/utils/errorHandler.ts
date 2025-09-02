// 统一错误处理机制
import { logger } from './logger';

export interface AppError {
  code: string;
  message: string;
  context?: string;
  originalError?: Error;
  timestamp: Date;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

export class ErrorHandler {
  private static instance: ErrorHandler;
  private errorQueue: AppError[] = [];
  private maxErrors: number = 100;

  private constructor() {}

  static getInstance(): ErrorHandler {
    if (!ErrorHandler.instance) {
      ErrorHandler.instance = new ErrorHandler();
    }
    return ErrorHandler.instance;
  }

  // 处理API错误
  handleApiError(error: any, context: string = 'API'): AppError {
    const appError: AppError = {
      code: error.code || 'API_ERROR',
      message: error.message || '网络请求失败',
      context,
      originalError: error,
      timestamp: new Date(),
      severity: this.determineSeverity(error),
    };

    this.logError(appError);
    this.addToQueue(appError);
    
    return appError;
  }

  // 处理网络错误
  handleNetworkError(error: any, context: string = 'NETWORK'): AppError {
    const appError: AppError = {
      code: 'NETWORK_ERROR',
      message: '网络连接异常，请检查网络设置',
      context,
      originalError: error,
      timestamp: new Date(),
      severity: 'medium',
    };

    this.logError(appError);
    this.addToQueue(appError);
    
    return appError;
  }

  // 处理验证错误
  handleValidationError(message: string, context: string = 'VALIDATION'): AppError {
    const appError: AppError = {
      code: 'VALIDATION_ERROR',
      message,
      context,
      timestamp: new Date(),
      severity: 'low',
    };

    this.logError(appError);
    this.addToQueue(appError);
    
    return appError;
  }

  // 处理权限错误
  handlePermissionError(message: string, context: string = 'PERMISSION'): AppError {
    const appError: AppError = {
      code: 'PERMISSION_ERROR',
      message,
      context,
      timestamp: new Date(),
      severity: 'medium',
    };

    this.logError(appError);
    this.addToQueue(appError);
    
    return appError;
  }

  // 处理未知错误
  handleUnknownError(error: any, context: string = 'UNKNOWN'): AppError {
    const appError: AppError = {
      code: 'UNKNOWN_ERROR',
      message: error?.message || '发生未知错误',
      context,
      originalError: error,
      timestamp: new Date(),
      severity: 'high',
    };

    this.logError(appError);
    this.addToQueue(appError);
    
    return appError;
  }

  // 获取用户友好的错误消息
  getUserFriendlyMessage(error: AppError): string {
    const messageMap: Record<string, string> = {
      'NETWORK_ERROR': '网络连接异常，请检查网络设置后重试',
      'API_ERROR': '服务暂时不可用，请稍后重试',
      'VALIDATION_ERROR': error.message,
      'PERMISSION_ERROR': error.message,
      'LOCATION_SERVICES_DISABLED': '请在设置中开启位置服务',
      'LOCATION_PERMISSION_DENIED': '需要位置权限才能使用此功能',
      'CAMERA_PERMISSION_DENIED': '需要相机权限才能拍照',
      'STORAGE_PERMISSION_DENIED': '需要存储权限才能保存文件',
      'UNKNOWN_ERROR': '操作失败，请重试',
    };

    return messageMap[error.code] || error.message || '操作失败，请重试';
  }

  // 判断错误严重程度
  private determineSeverity(error: any): AppError['severity'] {
    if (error.status >= 500) return 'critical';
    if (error.status >= 400) return 'medium';
    if (error.code === 'NETWORK_ERROR') return 'medium';
    if (error.code === 'VALIDATION_ERROR') return 'low';
    return 'medium';
  }

  // 记录错误日志
  private logError(error: AppError): void {
    const logMessage = `${error.code}: ${error.message}`;
    
    switch (error.severity) {
      case 'critical':
        logger.error(logMessage, error.context, error.originalError);
        break;
      case 'high':
        logger.error(logMessage, error.context, error.originalError);
        break;
      case 'medium':
        logger.warn(logMessage, error.context, error.originalError);
        break;
      case 'low':
        logger.info(logMessage, error.context, error.originalError);
        break;
    }
  }

  // 添加到错误队列
  private addToQueue(error: AppError): void {
    this.errorQueue.push(error);
    
    if (this.errorQueue.length > this.maxErrors) {
      this.errorQueue = this.errorQueue.slice(-this.maxErrors);
    }
  }

  // 获取错误队列
  getErrorQueue(): AppError[] {
    return [...this.errorQueue];
  }

  // 清空错误队列
  clearErrorQueue(): void {
    this.errorQueue = [];
  }

  // 重试机制
  async retry<T>(
    operation: () => Promise<T>,
    maxRetries: number = 3,
    delay: number = 1000,
    context: string = 'RETRY'
  ): Promise<T> {
    let lastError: any;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        logger.debug(`尝试执行操作，第 ${attempt} 次`, context);
        return await operation();
      } catch (error) {
        lastError = error;
        logger.warn(`操作失败，第 ${attempt} 次尝试`, context, error);
        
        if (attempt < maxRetries) {
          await new Promise(resolve => setTimeout(resolve, delay * attempt));
        }
      }
    }
    
    throw this.handleApiError(lastError, context);
  }
}

// 导出单例实例
export const errorHandler = ErrorHandler.getInstance();

// 导出便捷方法
export const handleError = {
  api: (error: any, context?: string) => errorHandler.handleApiError(error, context),
  network: (error: any, context?: string) => errorHandler.handleNetworkError(error, context),
  validation: (message: string, context?: string) => errorHandler.handleValidationError(message, context),
  permission: (message: string, context?: string) => errorHandler.handlePermissionError(message, context),
  unknown: (error: any, context?: string) => errorHandler.handleUnknownError(error, context),
};

export default errorHandler;
