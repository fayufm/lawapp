// 统一日志管理系统
const __DEV__ = process.env.NODE_ENV === 'development';

export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
}

export interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: Date;
  context?: string;
  data?: any;
}

class Logger {
  private static instance: Logger;
  private logLevel: LogLevel = __DEV__ ? LogLevel.DEBUG : LogLevel.WARN;
  private logs: LogEntry[] = [];
  private maxLogs: number = 1000;

  private constructor() {}

  static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger();
    }
    return Logger.instance;
  }

  setLogLevel(level: LogLevel): void {
    this.logLevel = level;
  }

  private shouldLog(level: LogLevel): boolean {
    return level >= this.logLevel;
  }

  private addLog(level: LogLevel, message: string, context?: string, data?: any): void {
    const logEntry: LogEntry = {
      level,
      message,
      timestamp: new Date(),
      context,
      data,
    };

    this.logs.push(logEntry);
    
    // 保持日志数量在限制内
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs);
    }

    // 在开发环境中输出到控制台
    if (__DEV__) {
      const prefix = context ? `[${context}]` : '';
      const timestamp = logEntry.timestamp.toISOString();
      
      switch (level) {
        case LogLevel.DEBUG:
          console.log(`🐛 ${timestamp} ${prefix} ${message}`, data || '');
          break;
        case LogLevel.INFO:
          console.info(`ℹ️ ${timestamp} ${prefix} ${message}`, data || '');
          break;
        case LogLevel.WARN:
          console.warn(`⚠️ ${timestamp} ${prefix} ${message}`, data || '');
          break;
        case LogLevel.ERROR:
          console.error(`❌ ${timestamp} ${prefix} ${message}`, data || '');
          break;
      }
    }
  }

  debug(message: string, context?: string, data?: any): void {
    if (this.shouldLog(LogLevel.DEBUG)) {
      this.addLog(LogLevel.DEBUG, message, context, data);
    }
  }

  info(message: string, context?: string, data?: any): void {
    if (this.shouldLog(LogLevel.INFO)) {
      this.addLog(LogLevel.INFO, message, context, data);
    }
  }

  warn(message: string, context?: string, data?: any): void {
    if (this.shouldLog(LogLevel.WARN)) {
      this.addLog(LogLevel.WARN, message, context, data);
    }
  }

  error(message: string, context?: string, data?: any): void {
    if (this.shouldLog(LogLevel.ERROR)) {
      this.addLog(LogLevel.ERROR, message, context, data);
    }
  }

  // 获取所有日志
  getLogs(): LogEntry[] {
    return [...this.logs];
  }

  // 获取特定级别的日志
  getLogsByLevel(level: LogLevel): LogEntry[] {
    return this.logs.filter(log => log.level === level);
  }

  // 清空日志
  clearLogs(): void {
    this.logs = [];
  }

  // 导出日志为字符串
  exportLogs(): string {
    return this.logs
      .map(log => {
        const levelName = LogLevel[log.level];
        const context = log.context ? `[${log.context}]` : '';
        const data = log.data ? ` | Data: ${JSON.stringify(log.data)}` : '';
        return `${log.timestamp.toISOString()} [${levelName}] ${context} ${log.message}${data}`;
      })
      .join('\n');
  }
}

// 导出单例实例
export const logger = Logger.getInstance();

// 导出便捷方法
export const log = {
  debug: (message: string, context?: string, data?: any) => logger.debug(message, context, data),
  info: (message: string, context?: string, data?: any) => logger.info(message, context, data),
  warn: (message: string, context?: string, data?: any) => logger.warn(message, context, data),
  error: (message: string, context?: string, data?: any) => logger.error(message, context, data),
};

export default logger;
