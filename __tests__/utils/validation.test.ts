import {
  validateField,
  validateForm,
  isValidEmail,
  isValidPhone,
  validatePasswordStrength,
  formatPhone,
  maskPhone,
  maskEmail,
  EMAIL_REGEX,
  PHONE_REGEX,
  commonRules,
} from '../../src/utils/validation';

describe('Validation Utils', () => {
  describe('validateField', () => {
    it('should validate required fields', () => {
      const result = validateField('', { required: true });
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('此字段为必填项');
    });

    it('should validate minimum length', () => {
      const result = validateField('ab', { minLength: 3 });
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('最少需要3个字符');
    });

    it('should validate maximum length', () => {
      const result = validateField('abcdef', { maxLength: 5 });
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('最多允许5个字符');
    });

    it('should validate pattern', () => {
      const result = validateField('invalid-email', { pattern: EMAIL_REGEX });
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('格式不正确');
    });

    it('should pass valid input', () => {
      const result = validateField('test@example.com', { 
        required: true, 
        pattern: EMAIL_REGEX 
      });
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });
  });

  describe('validateForm', () => {
    it('should validate entire form', () => {
      const data = {
        email: 'invalid-email',
        password: '123',
        name: '',
      };
      
      const rules = {
        email: commonRules.email,
        password: commonRules.password,
        name: commonRules.name,
      };

      const result = validateForm(data, rules);
      expect(result.isValid).toBe(false);
      expect(result.errors.email).toBeDefined();
      expect(result.errors.password).toBeDefined();
      expect(result.errors.name).toBeDefined();
    });
  });

  describe('isValidEmail', () => {
    it('should validate email format', () => {
      expect(isValidEmail('test@example.com')).toBe(true);
      expect(isValidEmail('invalid-email')).toBe(false);
      expect(isValidEmail('')).toBe(false);
    });
  });

  describe('isValidPhone', () => {
    it('should validate Chinese phone numbers', () => {
      expect(isValidPhone('13800138000')).toBe(true);
      expect(isValidPhone('12345678901')).toBe(false);
      expect(isValidPhone('138001380001')).toBe(false);
    });
  });

  describe('validatePasswordStrength', () => {
    it('should evaluate password strength', () => {
      const weak = validatePasswordStrength('123');
      expect(weak.score).toBeLessThan(3);
      expect(weak.feedback.length).toBeGreaterThan(0);

      const strong = validatePasswordStrength('StrongPass123!');
      expect(strong.score).toBeGreaterThanOrEqual(4);
    });
  });

  describe('formatPhone', () => {
    it('should format phone number', () => {
      expect(formatPhone('13800138000')).toBe('138 0013 8000');
      expect(formatPhone('123')).toBe('123');
    });
  });

  describe('maskPhone', () => {
    it('should mask phone number', () => {
      expect(maskPhone('13800138000')).toBe('138****8000');
      expect(maskPhone('123')).toBe('123');
    });
  });

  describe('maskEmail', () => {
    it('should mask email address', () => {
      expect(maskEmail('test@example.com')).toBe('te***@example.com');
      expect(maskEmail('a@b.com')).toBe('a@b.com');
    });
  });
});
