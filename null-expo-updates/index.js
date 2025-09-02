// 空的 expo-updates 替代模块
module.exports = {
  checkForUpdateAsync: () => Promise.resolve({ isAvailable: false }),
  fetchUpdateAsync: () => Promise.resolve({ isNew: false }),
  reloadAsync: () => Promise.resolve(),
  isEnabled: false,
  isEmbeddedLaunch: true,
  channel: null,
  updateId: null,
  manifest: {},
  localAssets: {},
  isUsingEmbeddedAssets: true
};
