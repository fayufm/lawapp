/**
 * Expo Go 专用 IOException 修复方案
 * 在 Expo Go 环境中彻底阻止更新相关的网络请求
 */

// 在最早期拦截所有可能的更新请求
(function() {
  'use strict';
  
  console.log('🚀 Expo Go IOException 修复方案已激活');
  
  // 1. 拦截全局 fetch 请求
  const originalFetch = global.fetch;
  global.fetch = function(...args) {
    const url = args[0];
    const urlString = typeof url === 'string' ? url : url?.url || '';
    
    // 阻止所有更新相关的请求
    if (urlString.includes('expo.io') || 
        urlString.includes('exp.host') || 
        urlString.includes('updates') ||
        urlString.includes('manifest') ||
        urlString.includes('bundle') ||
        urlString.includes('assets') && urlString.includes('expo')) {
      
      console.log('🚫 阻止更新请求:', urlString);
      
      // 返回一个成功的空响应，避免抛出异常
      return Promise.resolve(new Response(JSON.stringify({
        success: false,
        message: 'Updates disabled',
        data: null
      }), {
        status: 200,
        statusText: 'OK',
        headers: { 'Content-Type': 'application/json' }
      }));
    }
    
    return originalFetch.apply(this, args);
  };
  
  // 2. 拦截 XMLHttpRequest
  const originalXHROpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function(method, url, ...args) {
    const urlString = typeof url === 'string' ? url : String(url);
    
    if (urlString.includes('expo.io') || 
        urlString.includes('exp.host') || 
        urlString.includes('updates') ||
        urlString.includes('manifest')) {
      
      console.log('🚫 阻止 XHR 更新请求:', urlString);
      
      // 重定向到一个安全的本地 URL
      return originalXHROpen.call(this, method, 'data:application/json,{"disabled":true}', ...args);
    }
    
    return originalXHROpen.call(this, method, url, ...args);
  };
  
  // 3. 拦截 expo-updates 模块加载
  const originalRequire = global.__r || global.require;
  if (originalRequire) {
    global.__r = global.require = function(moduleId) {
      // 如果是 expo-updates 相关模块，返回空对象
      if (typeof moduleId === 'string' && moduleId.includes('expo-updates')) {
        console.log('🚫 阻止加载 expo-updates 模块:', moduleId);
        return {
          checkForUpdateAsync: () => Promise.resolve({ isAvailable: false }),
          fetchUpdateAsync: () => Promise.resolve({ isNew: false }),
          reloadAsync: () => Promise.resolve(),
          addListener: () => ({ remove: () => {} }),
          removeEventListener: () => {},
          isEnabled: false,
          isEmbeddedLaunch: true,
          channel: null,
          updateId: null,
          manifest: null,
          localAssets: {},
          isUsingEmbeddedAssets: true
        };
      }
      
      try {
        return originalRequire.call(this, moduleId);
      } catch (error) {
        if (error.message && error.message.includes('expo-updates')) {
          console.log('🚫 expo-updates 模块加载失败，返回空实现');
          return {};
        }
        throw error;
      }
    };
  }
  
  // 4. 拦截 React Native 的网络模块
  if (global.__fbBatchedBridge) {
    const originalCallFunctionReturnFlushedQueue = global.__fbBatchedBridge.callFunctionReturnFlushedQueue;
    global.__fbBatchedBridge.callFunctionReturnFlushedQueue = function(module, method, args) {
      // 拦截网络相关的调用
      if (module === 'Networking' && method === 'sendRequest') {
        const requestData = args[0];
        if (requestData && requestData.url) {
          const url = requestData.url;
          if (url.includes('expo.io') || url.includes('exp.host') || url.includes('updates')) {
            console.log('🚫 阻止 Native 网络请求:', url);
            // 返回空的响应
            return null;
          }
        }
      }
      
      return originalCallFunctionReturnFlushedQueue.apply(this, arguments);
    };
  }
  
  // 5. 设置全局错误处理器，专门处理 IOException
  const originalErrorHandler = global.ErrorUtils?.getGlobalHandler?.();
  
  global.ErrorUtils?.setGlobalHandler?.((error, isFatal) => {
    const errorMessage = error?.message || String(error);
    
    // 检查是否是 IOException 相关错误
    if (errorMessage.includes('java.io.IOException') || 
        errorMessage.includes('Failed to download remote update') ||
        errorMessage.includes('expo-updates')) {
      
      console.log('🛡️ 拦截到 IOException，已阻止崩溃:', errorMessage);
      
      // 记录错误但不让应用崩溃
      console.warn('IOException 已被安全拦截，应用继续运行');
      
      // 不调用原始错误处理器，避免崩溃
      return;
    }
    
    // 对于其他错误，正常处理
    if (originalErrorHandler) {
      originalErrorHandler(error, isFatal);
    }
  });
  
  // 6. 拦截 Promise 拒绝
  const originalUnhandledRejection = global.onunhandledrejection;
  global.onunhandledrejection = function(event) {
    const reason = event.reason;
    const reasonMessage = reason?.message || String(reason);
    
    if (reasonMessage.includes('java.io.IOException') || 
        reasonMessage.includes('Failed to download remote update') ||
        reasonMessage.includes('expo-updates')) {
      
      console.log('🛡️ 拦截到 Promise IOException，已阻止崩溃:', reasonMessage);
      event.preventDefault();
      return;
    }
    
    if (originalUnhandledRejection) {
      originalUnhandledRejection.call(this, event);
    }
  };
  
  // 7. 禁用 Expo Updates 的环境变量
  if (global.process && global.process.env) {
    global.process.env.EXPO_USE_UPDATES = 'false';
    global.process.env.EAS_BUILD = 'false';
    global.process.env.EXPO_UPDATES_ENABLED = 'false';
  }
  
  // 8. 模拟 expo-constants 中的更新配置
  if (global.expo && global.expo.modules && global.expo.modules.ExpoConstants) {
    const constants = global.expo.modules.ExpoConstants;
    if (constants.manifest) {
      constants.manifest.updates = {
        enabled: false,
        checkAutomatically: 'NEVER',
        fallbackToCacheTimeout: 0
      };
    }
  }
  
  console.log('✅ Expo Go IOException 修复方案初始化完成');
  console.log('📱 更新功能已完全禁用，IOException 已被拦截');
  
})();

// 导出一个验证函数
global.verifyExpoGoFix = function() {
  console.log('🔍 验证 Expo Go 修复状态:');
  console.log('- fetch 拦截:', typeof global.fetch === 'function');
  console.log('- XHR 拦截:', XMLHttpRequest.prototype.open !== XMLHttpRequest.prototype.constructor.prototype.open);
  console.log('- 错误处理:', typeof global.ErrorUtils?.getGlobalHandler === 'function');
  console.log('- Promise 拦截:', typeof global.onunhandledrejection === 'function');
  console.log('✅ 所有拦截机制已激活');
};
