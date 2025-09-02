const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// 添加缓存重置配置
config.resetCache = true;

// 优化解析器配置
config.resolver.platforms = ['ios', 'android', 'native', 'web'];

// 禁用 Flow 文件解析
config.resolver.sourceExts = ['js', 'jsx', 'ts', 'tsx', 'json'];

// 忽略 Flow 文件
config.resolver.blockList = [
  /.*\.flow$/,
  /.*\/flow\/.*$/,
  /.*\/flow-typed\/.*$/,
  /expo-updates/
];

// 禁用 Expo Updates 相关的 Metro 插件
config.transformer = {
  ...config.transformer,
  minifierConfig: {
    ...config.transformer.minifierConfig,
    keep_fnames: true,
  },
  // 禁用 Flow 转换
  enableBabelRCLookup: false,
};

module.exports = config;
