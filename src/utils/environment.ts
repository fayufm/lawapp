import { Platform } from 'react-native';
import Constants from 'expo-constants';

export const isDevelopment = __DEV__;
export const isProduction = !__DEV__;

// 检查是否在模拟器中运行
export const isSimulator = () => {
  if (Platform.OS === 'ios') {
    return Constants.platform?.ios?.simulator || false;
  } else if (Platform.OS === 'android') {
    return Constants.platform?.android?.isDevice === false;
  }
  return false;
};

// 检查是否在真实设备上运行
export const isRealDevice = () => {
  return !isSimulator();
};

// 环境配置
export const ENV_CONFIG = {
  // 开发环境配置
  development: {
    useRealLocation: false, // 开发时默认不使用真实位置
    defaultLocation: {
      latitude: 39.9042,
      longitude: 116.4074,
      address: '北京市'
    }
  },
  // 生产环境配置
  production: {
    useRealLocation: true, // 生产环境使用真实位置
    defaultLocation: {
      latitude: 39.9042,
      longitude: 116.4074,
      address: '北京市'
    }
  }
};

// 获取当前环境配置
export const getCurrentConfig = () => {
  return isDevelopment ? ENV_CONFIG.development : ENV_CONFIG.production;
};

// 是否应该使用真实位置服务
export const shouldUseRealLocation = () => {
  const config = getCurrentConfig();
  // 如果是生产环境，或者是开发环境但在真实设备上，则尝试使用真实位置
  return config.useRealLocation && (isProduction || isRealDevice());
};
