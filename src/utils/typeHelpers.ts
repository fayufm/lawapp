// TypeScript 类型辅助工具

/**
 * 安全的对象键访问
 */
export const safeGet = <T, K extends keyof T>(obj: T, key: K): T[K] | undefined => {
  return obj && typeof obj === 'object' ? obj[key] : undefined;
};

/**
 * 类型守卫：检查是否为有效字符串
 */
export const isValidString = (value: unknown): value is string => {
  return typeof value === 'string' && value.length > 0;
};

/**
 * 类型守卫：检查是否为有效数字
 */
export const isValidNumber = (value: unknown): value is number => {
  return typeof value === 'number' && !isNaN(value) && isFinite(value);
};

/**
 * 类型守卫：检查是否为有效对象
 */
export const isValidObject = <T>(value: unknown): value is T => {
  return value !== null && typeof value === 'object';
};

/**
 * 安全的JSON解析
 */
export const safeJsonParse = <T>(json: string, fallback: T): T => {
  try {
    const parsed = JSON.parse(json);
    return parsed as T;
  } catch {
    return fallback;
  }
};

/**
 * 创建类型安全的枚举检查器
 */
export const createEnumChecker = <T extends Record<string, string | number>>(
  enumObject: T
) => {
  const values = Object.values(enumObject);
  return (value: unknown): value is T[keyof T] => {
    return values.includes(value as T[keyof T]);
  };
};

/**
 * 安全的数组访问
 */
export const safeArrayAccess = <T>(array: T[], index: number): T | undefined => {
  return array && Array.isArray(array) && index >= 0 && index < array.length 
    ? array[index] 
    : undefined;
};

/**
 * 类型断言辅助函数
 */
export const assertNever = (value: never): never => {
  throw new Error(`Unexpected value: ${value}`);
};

/**
 * 可选链式调用
 */
export const optional = <T, R>(
  value: T | null | undefined,
  callback: (value: T) => R
): R | undefined => {
  return value != null ? callback(value) : undefined;
};
