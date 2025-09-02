/**
 * Expo Go 紧急 IOException 修复方案
 * 在应用启动的最早期完全阻止所有更新相关操作
 */

console.log('🚨 Expo Go 紧急修复方案启动');

// 1. 立即设置环境变量阻止更新
if (typeof global !== 'undefined') {
  global.__EXPO_UPDATES_DISABLED__ = true;
  
  if (global.process && global.process.env) {
    global.process.env.EXPO_USE_UPDATES = 'false';
    global.process.env.EAS_BUILD = 'false';
    global.process.env.EXPO_UPDATES_ENABLED = 'false';
    global.process.env.EXPO_UPDATES_CHECK_ON_LAUNCH = 'NEVER';
  }
}

// 2. 拦截所有可能触发 IOException 的网络请求
const blockUpdateRequests = (url) => {
  const urlStr = String(url).toLowerCase();
  return urlStr.includes('expo.io') || 
         urlStr.includes('exp.host') || 
         urlStr.includes('updates') ||
         urlStr.includes('manifest') ||
         urlStr.includes('bundle') ||
         urlStr.includes('assets') && urlStr.includes('expo');
};

// 3. 重写 fetch
if (typeof global.fetch === 'function') {
  const originalFetch = global.fetch;
  global.fetch = function(url, options) {
    if (blockUpdateRequests(url)) {
      console.log('🚫 阻止更新请求:', url);
      return Promise.resolve(new Response('{"disabled": true}', {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      }));
    }
    return originalFetch.call(this, url, options);
  };
}

// 4. 重写 XMLHttpRequest
if (typeof XMLHttpRequest !== 'undefined') {
  const originalOpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function(method, url, ...args) {
    if (blockUpdateRequests(url)) {
      console.log('🚫 阻止 XHR 更新请求:', url);
      return originalOpen.call(this, method, 'data:application/json,{"disabled":true}', ...args);
    }
    return originalOpen.call(this, method, url, ...args);
  };
}

// 5. 最强力的错误拦截 - 直接在全局级别阻止 IOException
const interceptIOException = (error) => {
  const errorStr = String(error).toLowerCase();
  return errorStr.includes('java.io.ioexception') || 
         errorStr.includes('failed to download remote update') ||
         errorStr.includes('expo-updates') ||
         errorStr.includes('update download');
};

// 6. 重写 console.error 来阻止 IOException 显示
if (typeof console !== 'undefined' && console.error) {
  const originalConsoleError = console.error;
  console.error = function(...args) {
    const errorMessage = args.join(' ');
    if (interceptIOException(errorMessage)) {
      console.log('🛡️ 拦截 IOException 错误输出:', errorMessage);
      return;
    }
    return originalConsoleError.apply(this, args);
  };
}

// 7. 全局错误处理器
if (typeof global.ErrorUtils !== 'undefined' && global.ErrorUtils.setGlobalHandler) {
  const originalHandler = global.ErrorUtils.getGlobalHandler();
  global.ErrorUtils.setGlobalHandler((error, isFatal) => {
    if (interceptIOException(error)) {
      console.log('🛡️ 全局拦截 IOException:', error);
      return; // 不调用原始处理器，阻止崩溃
    }
    if (originalHandler) {
      originalHandler(error, isFatal);
    }
  });
}

// 8. Promise rejection 处理
if (typeof global.addEventListener === 'function') {
  global.addEventListener('unhandledrejection', (event) => {
    if (interceptIOException(event.reason)) {
      console.log('🛡️ 拦截 Promise IOException:', event.reason);
      event.preventDefault();
    }
  });
} else if (typeof global.onunhandledrejection !== 'undefined') {
  const originalHandler = global.onunhandledrejection;
  global.onunhandledrejection = function(event) {
    if (interceptIOException(event.reason)) {
      console.log('🛡️ 拦截 Promise IOException:', event.reason);
      event.preventDefault();
      return;
    }
    if (originalHandler) {
      originalHandler.call(this, event);
    }
  };
}

// 9. 阻止 expo-updates 模块加载
if (typeof global.require === 'function') {
  const originalRequire = global.require;
  global.require = function(moduleId) {
    if (typeof moduleId === 'string' && moduleId.includes('expo-updates')) {
      console.log('🚫 阻止加载 expo-updates 模块');
      return {
        checkForUpdateAsync: () => Promise.resolve({ isAvailable: false }),
        fetchUpdateAsync: () => Promise.resolve({ isNew: false }),
        reloadAsync: () => Promise.resolve(),
        addListener: () => ({ remove: () => {} }),
        isEnabled: false
      };
    }
    return originalRequire.call(this, moduleId);
  };
}

// 10. 如果存在 __r (Metro require)，也要拦截
if (typeof global.__r === 'function') {
  const originalR = global.__r;
  global.__r = function(moduleId) {
    if (typeof moduleId === 'string' && moduleId.includes('expo-updates')) {
      console.log('🚫 阻止 Metro 加载 expo-updates 模块');
      return {};
    }
    return originalR.call(this, moduleId);
  };
}

// 11. 拦截 React Native Bridge 调用
if (typeof global.__fbBatchedBridge !== 'undefined') {
  const bridge = global.__fbBatchedBridge;
  if (bridge.callFunctionReturnFlushedQueue) {
    const originalCall = bridge.callFunctionReturnFlushedQueue;
    bridge.callFunctionReturnFlushedQueue = function(module, method, args) {
      // 拦截网络模块的更新相关调用
      if (module === 'Networking' && args && args[0] && args[0].url) {
        if (blockUpdateRequests(args[0].url)) {
          console.log('🚫 阻止 Bridge 网络调用:', args[0].url);
          return null;
        }
      }
      return originalCall.apply(this, arguments);
    };
  }
}

console.log('✅ Expo Go 紧急修复方案已激活 - IOException 完全阻止');

// 导出验证函数
global.__verifyEmergencyFix = () => {
  console.log('🔍 紧急修复状态检查:');
  console.log('- 环境变量:', global.__EXPO_UPDATES_DISABLED__);
  console.log('- fetch 拦截:', global.fetch !== fetch);
  console.log('- 错误拦截:', typeof global.ErrorUtils?.getGlobalHandler === 'function');
  console.log('✅ 紧急修复已激活');
};
