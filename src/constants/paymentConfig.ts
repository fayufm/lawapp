// 支付配置 - 预留配置空间，待申请支付资质后填入
// TODO: 申请支付资质后填入真实配置信息

export const PAYMENT_CONFIG = {
  // 微信支付配置 (待申请)
  WECHAT: {
    APP_ID: process.env.WECHAT_APP_ID || 'PLACEHOLDER_WECHAT_APP_ID',
    MCH_ID: process.env.WECHAT_MCH_ID || 'PLACEHOLDER_MCH_ID', 
    API_KEY: process.env.WECHAT_API_KEY || 'PLACEHOLDER_API_KEY',
    NOTIFY_URL: process.env.WECHAT_NOTIFY_URL || 'https://yourdomain.com/api/payment/wechat/notify',
    ENABLED: false // 待资质申请后改为true
  },

  // 支付宝配置 (待申请)
  ALIPAY: {
    APP_ID: process.env.ALIPAY_APP_ID || 'PLACEHOLDER_ALIPAY_APP_ID',
    PRIVATE_KEY: process.env.ALIPAY_PRIVATE_KEY || 'PLACEHOLDER_PRIVATE_KEY',
    ALIPAY_PUBLIC_KEY: process.env.ALIPAY_PUBLIC_KEY || 'PLACEHOLDER_PUBLIC_KEY',
    NOTIFY_URL: process.env.ALIPAY_NOTIFY_URL || 'https://yourdomain.com/api/payment/alipay/notify',
    ENABLED: false // 待资质申请后改为true
  },

  // 平台配置
  PLATFORM: {
    COMMISSION_RATE: 0.0007, // 0.07% 佣金率
    SETTLEMENT_ACCOUNT: process.env.PLATFORM_ACCOUNT || 'PLACEHOLDER_ACCOUNT', // 平台收款账户
    AUTO_SETTLEMENT: true, // 自动分账
    SETTLEMENT_DELAY: 0 // T+0 实时分账
  },

  // 支付方式配置
  PAYMENT_METHODS: {
    WECHAT_PAY: {
      name: '微信支付',
      icon: 'logo-wechat',
      enabled: false, // 待开通后改为true
      fee_rate: 0.006 // 0.6%
    },
    ALIPAY: {
      name: '支付宝',
      icon: 'logo-alipay', 
      enabled: false, // 待开通后改为true
      fee_rate: 0.006 // 0.6%
    }
  }
};

// 支付环境配置
export const PAYMENT_ENV = {
  IS_PRODUCTION: process.env.NODE_ENV === 'production',
  SANDBOX_MODE: process.env.PAYMENT_SANDBOX === 'true',
  DEBUG_PAYMENT: process.env.DEBUG_PAYMENT === 'true'
};

// 支付限额配置
export const PAYMENT_LIMITS = {
  MIN_AMOUNT: 1, // 最小支付金额 1元
  MAX_AMOUNT: 50000, // 最大支付金额 5万元
  DAILY_LIMIT: 100000, // 日限额 10万元
  MONTHLY_LIMIT: 500000 // 月限额 50万元
};
