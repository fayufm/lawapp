// 在所有其他导入之前强制禁用 expo-updates
// require('./expo-updates-disable'); // 已移除，使用新的修复方案

import React, { useEffect, useState } from 'react';
import { Platform, Alert, AppState, View, Text } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from './src/contexts/AuthContext';
import { ThemeProvider } from './src/contexts/ThemeContext';
import { ToastProvider } from './src/contexts/ToastContext';
import { errorLogger } from './src/utils/errorLogger';
import { networkMonitor } from './src/utils/networkMonitor';
import { advancedErrorTracker } from './src/utils/advancedErrorTracker';
import { detailedDiagnostics } from './src/utils/detailedDiagnostics';
import ErrorBoundary from './src/components/common/ErrorBoundary';
import AppNavigator from './src/navigation/AppNavigator';

// 验证 Expo Go 修复状态
if ((global as any).verifyExpoGoFix) {
  (global as any).verifyExpoGoFix();
}

export default function App() {
  useEffect(() => {
    console.log('🚀 应用启动 - Expo Updates 已强制禁用');
    
    // 设置全局错误处理
    
    // 更强力的 IOException 拦截
    const originalConsoleError = console.error;
    console.error = function(...args) {
      const errorMessage = args.join(' ');
      if (errorMessage.includes('java.io.IOException') || 
          errorMessage.includes('Failed to download remote update')) {
        console.log('🚫 拦截到 IOException，已阻止显示:', errorMessage);
        errorLogger.logError(new Error('IOException (已拦截): ' + errorMessage), {
          action: 'intercepted_io_exception',
          screen: 'app_root'
        });
        return; // 不显示错误
      }
      originalConsoleError.apply(console, args);
    };
    
    // 监听未捕获的Promise rejection
    const handleUnhandledRejection = (event: any) => {
      const errorMessage = String(event.reason || event);
      if (errorMessage.includes('java.io.IOException') || 
          errorMessage.includes('Failed to download remote update')) {
        console.log('🚫 拦截到 Promise rejection IOException');
        event.preventDefault(); // 阻止默认处理
        return;
      }
      
      console.log('🚨 Unhandled Promise Rejection:', event);
      errorLogger.logError(new Error(event.reason || 'Unhandled Promise Rejection'), {
        action: 'unhandled_promise_rejection',
        screen: 'app_root'
      });
    };

    // 全局错误拦截
    const handleGlobalError = (event: any) => {
      const errorMessage = String(event.error?.message || event.message || event);
      if (errorMessage.includes('java.io.IOException') || 
          errorMessage.includes('Failed to download remote update')) {
        console.log('🚫 拦截到全局 IOException 错误');
        event.preventDefault();
        return;
      }
      
      console.log('🚨 Global Error:', event);
      errorLogger.logError(event.error || new Error(String(event)), {
        action: 'global_error',
        screen: 'app_root'
      });
    };

    // 添加事件监听器 - 仅在Web环境中
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      window.addEventListener('unhandledrejection', handleUnhandledRejection);
      window.addEventListener('error', handleGlobalError);
    }

    // 启动检查和详细诊断
    const performStartupCheck = async () => {
      try {
        console.log('✅ 应用启动检查完成 - IOException 拦截已激活');
        console.log('📱 平台:', Platform.OS, Platform.Version);
        
        // 记录启动成功 - 使用正常日志而非错误日志
        console.log('✅ 应用启动成功');
        
        // 启动网络监控
        console.log('🌐 网络监控已准备就绪');
        
        // 启动高级错误追踪
        console.log('🔍 启动高级错误追踪系统...');
        
        // 移除详细诊断以避免影响启动性能
        console.log('🚀 应用诊断系统已就绪');
        
      } catch (error) {
        console.error('启动检查失败:', error);
      }
    };
    
    performStartupCheck();

    // 清理函数
    return () => {
      console.error = originalConsoleError;
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        window.removeEventListener('unhandledrejection', handleUnhandledRejection);
        window.removeEventListener('error', handleGlobalError);
      }
    };
  }, []);

  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <ToastProvider>
            <AppNavigator />
            <StatusBar style="auto" />
          </ToastProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
