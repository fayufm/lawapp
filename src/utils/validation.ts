// 数据验证工具函数

export interface ValidationRule<T = string | number | boolean> {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  custom?: (value: T) => boolean | string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

// 邮箱验证正则
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// 手机号验证正则（中国大陆）
export const PHONE_REGEX = /^1[3-9]\d{9}$/;

// 身份证号验证正则
export const ID_CARD_REGEX = /^[1-9]\d{5}(18|19|20)\d{2}((0[1-9])|(1[0-2]))(([0-2][1-9])|10|20|30|31)\d{3}[0-9Xx]$/;

// 律师执业证号验证正则
export const LICENSE_REGEX = /^[A-Z]\d{8}$/;

/**
 * 验证单个字段
 */
export const validateField = <T extends string | number | boolean>(
  value: T | null | undefined, 
  rules: ValidationRule<T>
): ValidationResult => {
  const errors: string[] = [];

  // 必填验证
  if (rules.required && (!value || (typeof value === 'string' && value.trim() === ''))) {
    errors.push('此字段为必填项');
    return { isValid: false, errors };
  }

  // 如果值为空且非必填，则跳过其他验证
  if (!value || (typeof value === 'string' && value.trim() === '')) {
    return { isValid: true, errors: [] };
  }

  const stringValue = String(value).trim();

  // 最小长度验证
  if (rules.minLength && stringValue.length < rules.minLength) {
    errors.push(`最少需要${rules.minLength}个字符`);
  }

  // 最大长度验证
  if (rules.maxLength && stringValue.length > rules.maxLength) {
    errors.push(`最多允许${rules.maxLength}个字符`);
  }

  // 正则表达式验证
  if (rules.pattern && !rules.pattern.test(stringValue)) {
    errors.push('格式不正确');
  }

  // 自定义验证
  if (rules.custom) {
    const customResult = rules.custom(value);
    if (customResult !== true) {
      errors.push(typeof customResult === 'string' ? customResult : '验证失败');
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * 验证表单数据
 */
export const validateForm = <T extends Record<string, unknown>>(
  data: T,
  rules: Record<keyof T, ValidationRule>
): { isValid: boolean; errors: Record<string, string[]> } => {
  const errors: Record<string, string[]> = {};
  let isValid = true;

  Object.keys(rules).forEach(field => {
    const fieldResult = validateField(data[field] as string | number | boolean, rules[field]);
    if (!fieldResult.isValid) {
      errors[field] = fieldResult.errors;
      isValid = false;
    }
  });

  return { isValid, errors };
};

/**
 * 预定义验证规则
 */
export const commonRules = {
  email: {
    required: true,
    pattern: EMAIL_REGEX,
  },
  phone: {
    required: true,
    pattern: PHONE_REGEX,
  },
  password: {
    required: true,
    minLength: 6,
    maxLength: 20,
  },
  name: {
    required: true,
    minLength: 2,
    maxLength: 20,
  },
  licenseNumber: {
    required: true,
    pattern: LICENSE_REGEX,
  },
  idCard: {
    pattern: ID_CARD_REGEX,
  },
};

/**
 * 验证邮箱格式
 */
export const isValidEmail = (email: string): boolean => {
  return EMAIL_REGEX.test(email);
};

/**
 * 验证手机号格式
 */
export const isValidPhone = (phone: string): boolean => {
  return PHONE_REGEX.test(phone);
};

/**
 * 验证密码强度
 */
export const validatePasswordStrength = (password: string): {
  score: number;
  feedback: string[];
} => {
  const feedback: string[] = [];
  let score = 0;

  if (password.length >= 8) {
    score += 1;
  } else {
    feedback.push('密码长度至少8位');
  }

  if (/[a-z]/.test(password)) {
    score += 1;
  } else {
    feedback.push('包含小写字母');
  }

  if (/[A-Z]/.test(password)) {
    score += 1;
  } else {
    feedback.push('包含大写字母');
  }

  if (/\d/.test(password)) {
    score += 1;
  } else {
    feedback.push('包含数字');
  }

  if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    score += 1;
  } else {
    feedback.push('包含特殊字符');
  }

  return { score, feedback };
};

/**
 * 格式化手机号显示
 */
export const formatPhone = (phone: string): string => {
  if (!phone) return '';
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 11) {
    return `${cleaned.slice(0, 3)} ${cleaned.slice(3, 7)} ${cleaned.slice(7)}`;
  }
  return phone;
};

/**
 * 脱敏显示手机号
 */
export const maskPhone = (phone: string): string => {
  if (!phone || phone.length < 11) return phone;
  return `${phone.slice(0, 3)}****${phone.slice(-4)}`;
};

/**
 * 脱敏显示邮箱
 */
export const maskEmail = (email: string): string => {
  if (!email || !email.includes('@')) return email;
  const [username, domain] = email.split('@');
  if (username.length <= 2) return email;
  return `${username.slice(0, 2)}***@${domain}`;
};
