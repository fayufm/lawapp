// 应用常量配置
export const APP_CONFIG = {
  name: '法咨',
  version: '1.0.0',
  author: 'LawApp Team',
};

// 颜色主题
export const LIGHT_COLORS = {
  primary: '#2196F3',
  secondary: '#4CAF50',
  accent: '#FF9800',
  error: '#f44336',
  warning: '#FF9800',
  success: '#4CAF50',
  info: '#2196F3',
  
  // 基础颜色
  white: '#FFFFFF',
  black: '#000000',
  lightGray: '#E0E0E0',
  gray: '#999999',
  darkGray: '#666666',
  
  // 文本颜色
  text: {
    primary: '#333333',
    secondary: '#666666',
    disabled: '#999999',
    placeholder: '#CCCCCC',
  },
  textSecondary: '#666666',
  textDisabled: '#999999',
  backgroundCard: '#FFFFFF',
  
  // 阴影颜色
  shadow: '#000000',
  
  // 背景颜色
  background: {
    primary: '#F5F5F5',
    secondary: '#FFFFFF',
    card: '#FFFFFF',
    overlay: 'rgba(0, 0, 0, 0.5)',
  },
  
  // 边框颜色 - 使用更柔和的边框
  border: {
    light: 'rgba(0, 0, 0, 0.05)',
    medium: 'rgba(0, 0, 0, 0.1)',
    dark: 'rgba(0, 0, 0, 0.15)',
  },
};

export const DARK_COLORS = {
  primary: '#2196F3',
  secondary: '#4CAF50',
  accent: '#FF9800',
  error: '#f44336',
  warning: '#FF9800',
  success: '#4CAF50',
  info: '#2196F3',
  
  // 基础颜色
  white: '#000000',
  black: '#FFFFFF',
  lightGray: '#333333',
  gray: '#666666',
  darkGray: '#999999',
  
  // 文本颜色
  text: {
    primary: '#FFFFFF',
    secondary: '#CCCCCC',
    disabled: '#666666',
    placeholder: '#666666',
  },
  textSecondary: '#CCCCCC',
  textDisabled: '#666666',
  backgroundCard: '#1E1E1E',
  
  // 阴影颜色
  shadow: '#000000',
  
  // 背景颜色
  background: {
    primary: '#121212',
    secondary: '#1E1E1E',
    card: '#1E1E1E',
    overlay: 'rgba(0, 0, 0, 0.7)',
  },
  
  // 边框颜色
  border: {
    light: 'rgba(255, 255, 255, 0.1)',
    medium: 'rgba(255, 255, 255, 0.2)',
    dark: 'rgba(255, 255, 255, 0.3)',
  },
};

// 彩色主题
export const YELLOW_THEME = {
  ...LIGHT_COLORS,
  primary: '#FFC107',
  secondary: '#FFD54F',
  background: {
    primary: '#FFFDE7',
    secondary: '#FFF9C4',
    card: '#FFFFFF',
    overlay: 'rgba(0, 0, 0, 0.5)',
  },
};

export const GREEN_THEME = {
  ...LIGHT_COLORS,
  primary: '#4CAF50',
  secondary: '#81C784',
  background: {
    primary: '#E8F5E8',
    secondary: '#C8E6C9',
    card: '#FFFFFF',
    overlay: 'rgba(0, 0, 0, 0.5)',
  },
};

export const BLUE_THEME = {
  ...LIGHT_COLORS,
  primary: '#2196F3',
  secondary: '#64B5F6',
  background: {
    primary: '#E3F2FD',
    secondary: '#BBDEFB',
    card: '#FFFFFF',
    overlay: 'rgba(0, 0, 0, 0.5)',
  },
};

export const PINK_THEME = {
  ...LIGHT_COLORS,
  primary: '#E91E63',
  secondary: '#F06292',
  background: {
    primary: '#FCE4EC',
    secondary: '#F8BBD9',
    card: '#FFFFFF',
    overlay: 'rgba(0, 0, 0, 0.5)',
  },
};

export const BROWN_THEME = {
  ...LIGHT_COLORS,
  primary: '#795548',
  secondary: '#A1887F',
  background: {
    primary: '#EFEBE9',
    secondary: '#D7CCC8',
    card: '#FFFFFF',
    overlay: 'rgba(0, 0, 0, 0.5)',
  },
};

// 主题类型
export type ThemeType = 'light' | 'dark' | 'yellow' | 'green' | 'blue' | 'pink' | 'brown';

// 主题映射
export const THEME_COLORS = {
  light: LIGHT_COLORS,
  dark: DARK_COLORS,
  yellow: YELLOW_THEME,
  green: GREEN_THEME,
  blue: BLUE_THEME,
  pink: PINK_THEME,
  brown: BROWN_THEME,
};

// 默认使用浅色主题
export const COLORS = LIGHT_COLORS;

// 字体大小
export const FONT_SIZES = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 28,
  title: 32,
};

// 间距
export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

// 圆角
export const BORDER_RADIUS = {
  xs: 2,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  round: 50,
  full: 9999,
};

// 律师专业领域
export const LAWYER_SPECIALTIES = [
  '民事纠纷',
  '刑事辩护', 
  '合同法',
  '劳动法',
  '交通事故',
  '房产纠纷',
  '知识产权',
  '公司法',
  '婚姻家庭',
  '债权债务',
  '行政诉讼',
  '税务法',
  '建筑工程',
  '医疗纠纷',
  '保险理赔',
  '金融证券',
  '环境保护',
  '消费者权益',
  '互联网法',
  '涉外法务',
  '破产清算',
  '仲裁调解',
  '执行异议',
  '法律顾问',
];

// 咨询紧急程度
export const URGENCY_LEVELS = [
  { value: 'low', label: '不急', color: COLORS.success },
  { value: 'normal', label: '一般', color: COLORS.warning },
  { value: 'urgent', label: '紧急', color: COLORS.error },
] as const;


// API 端点（模拟）
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
  },
  LAWYERS: {
    LIST: '/lawyers',
    DETAIL: '/lawyers/:id',
    SEARCH: '/lawyers/search',
    NEARBY: '/lawyers/nearby',
  },
  CONSULTATIONS: {
    LIST: '/consultations',
    CREATE: '/consultations',
    DETAIL: '/consultations/:id',
    UPDATE: '/consultations/:id',
  },
  MESSAGES: {
    LIST: '/messages',
    SEND: '/messages',
    CONVERSATION: '/messages/conversation/:id',
  },
};

// 存储键名
export const STORAGE_KEYS = {
  USER: 'user',
  TOKEN: 'token',
  REFRESH_TOKEN: 'refresh_token',
  SETTINGS: 'settings',
  FAVORITES: 'favorites',
  REVIEWS: 'reviews',
  CASES: 'cases',
  CONSULTATIONS: 'consultations',
};
