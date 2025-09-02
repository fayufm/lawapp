/**
 * 强制禁用 Expo Updates 的脚本
 * 用于彻底阻止 expo-updates 模块的加载和执行
 */

// 在应用启动前拦截 expo-updates 模块
const originalRequire = require;

// 重写 require 函数来阻止 expo-updates 加载
require = function(id) {
  if (id === 'expo-updates' || id.includes('expo-updates')) {
    console.log('🚫 阻止加载 expo-updates 模块:', id);
    return {
      // 返回空的模拟对象
      checkForUpdateAsync: () => Promise.resolve({ isAvailable: false }),
      fetchUpdateAsync: () => Promise.resolve({ isNew: false }),
      reloadAsync: () => Promise.resolve(),
      isEnabled: false,
      isEmbeddedLaunch: true,
      channel: null,
      updateId: null,
      manifestString: null,
      manifest: {},
      localAssets: {},
      isUsingEmbeddedAssets: true,
    };
  }
  return originalRequire.apply(this, arguments);
};

// 全局禁用 Updates 相关功能
global.__EXPO_UPDATES_DISABLED__ = true;

// 拦截可能的网络请求
const originalFetch = global.fetch;
if (originalFetch) {
  global.fetch = function(url, options) {
    if (typeof url === 'string' && (
      url.includes('expo.io') || 
      url.includes('exp.host') || 
      url.includes('updates') ||
      url.includes('manifest')
    )) {
      console.log('🚫 阻止 Expo Updates 网络请求:', url);
      return Promise.reject(new Error('Expo Updates disabled'));
    }
    return originalFetch.apply(this, arguments);
  };
}

console.log('✅ Expo Updates 已被强制禁用');

module.exports = {};
