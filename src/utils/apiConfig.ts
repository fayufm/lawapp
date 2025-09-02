// API配置文件
export const API_CONFIG = {
  // 开发环境
  DEV: {
    BASE_URL: 'http://localhost:3000/api',
    TIMEOUT: 10000,
  },
  // 生产环境
  PROD: {
    BASE_URL: 'https://your-api-domain.com/api',
    TIMEOUT: 15000,
  },
  // 当前环境
  CURRENT: __DEV__ ? 'DEV' : 'PROD',
};

// 获取当前API基础URL
export const getApiBaseUrl = () => {
  const current = API_CONFIG.CURRENT as keyof typeof API_CONFIG;
  return (API_CONFIG[current] as any).BASE_URL;
};

// 获取请求超时时间
export const getTimeout = () => {
  const current = API_CONFIG.CURRENT as keyof typeof API_CONFIG;
  return (API_CONFIG[current] as any).TIMEOUT;
};

// API端点
export const API_ENDPOINTS = {
  // 认证相关
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
    VERIFY_EMAIL: '/auth/verify-email',
  },
  // 用户相关
  USER: {
    PROFILE: '/user/profile',
    UPDATE_PROFILE: '/user/profile',
    CHANGE_PASSWORD: '/user/change-password',
    DELETE_ACCOUNT: '/user/delete',
  },
  // 律师相关
  LAWYER: {
    LIST: '/lawyers',
    DETAIL: '/lawyers/:id',
    SEARCH: '/lawyers/search',
    REVIEWS: '/lawyers/:id/reviews',
    AVAILABILITY: '/lawyers/:id/availability',
  },
  // 咨询相关
  CONSULTATION: {
    CREATE: '/consultations',
    LIST: '/consultations',
    DETAIL: '/consultations/:id',
    UPDATE: '/consultations/:id',
    CANCEL: '/consultations/:id/cancel',
  },
  // 聊天相关
  CHAT: {
    CONVERSATIONS: '/chat/conversations',
    MESSAGES: '/chat/conversations/:id/messages',
    SEND_MESSAGE: '/chat/conversations/:id/messages',
  },
  // 案件相关
  CASE: {
    LIST: '/cases',
    CREATE: '/cases',
    DETAIL: '/cases/:id',
    UPDATE: '/cases/:id',
    DELETE: '/cases/:id',
  },
};

// 构建完整的API URL
export const buildApiUrl = (endpoint: string, params?: Record<string, string>) => {
  let url = getApiBaseUrl() + endpoint;
  
  if (params) {
    Object.keys(params).forEach(key => {
      url = url.replace(`:${key}`, params[key]);
    });
  }
  
  return url;
};
