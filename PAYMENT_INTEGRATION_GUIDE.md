# 支付功能集成指南

## 📋 当前状态

### ✅ 已完成 (可测试)
- 支付服务接口架构 (`paymentService.ts`)
- 质量保障系统 (`qualityAssuranceService.ts`) 
- 支付配置预留空间 (`paymentConfig.ts`)
- 模拟支付流程 (用于测试其他功能)

### ⏳ 待支付资质申请后实现
- 微信支付真实接入
- 支付宝真实接入
- 银行账户分账配置
- 生产环境支付流程

## 🧪 当前测试功能

### 模拟支付流程
```typescript
// 可以测试的功能
const paymentService = new PaymentService();

// 1. 费用计算 (真实逻辑)
const fees = paymentService.calculateFees(1000);
// 结果: { totalAmount: 1000, platformFee: 0.7, lawyerAmount: 999.3 }

// 2. 信用评估 (真实逻辑)
const credit = await paymentService.assessUserCredit(userId);

// 3. 模拟支付授权 (模拟实现)
const auth = await paymentService.createPaymentAuthorization(userId, 'wechat', 5000);

// 4. 模拟支付执行 (模拟实现)
const order = await paymentService.executePayment(consultationId, 1000, userId, lawyerId);
```

### 质量保障功能
```typescript
// 可以测试的功能
const qaService = new QualityAssuranceService();

// 1. 满意度付费计算 (真实逻辑)
const payment = qaService.calculateSatisfactionPayment(4); // 4星评价
// 结果: { paymentRatio: 0.8, platformFeeRatio: 0.0007 }

// 2. 恶意投诉检测 (部分真实逻辑)
const malicious = await qaService.detectMaliciousComplaint(userId, complaintData);

// 3. 新手律师扶持评估 (真实逻辑)
const support = await qaService.evaluateTraineeSupport(lawyerId);
```

## 🔧 支付资质申请后的配置步骤

### 1. 更新支付配置
```typescript
// src/constants/paymentConfig.ts
export const PAYMENT_CONFIG = {
  WECHAT: {
    APP_ID: '你的微信APP_ID',
    MCH_ID: '你的商户号',
    API_KEY: '你的API密钥',
    NOTIFY_URL: 'https://yourdomain.com/api/payment/wechat/notify',
    ENABLED: true // 改为true
  },
  ALIPAY: {
    APP_ID: '你的支付宝APP_ID',
    PRIVATE_KEY: '你的私钥',
    ALIPAY_PUBLIC_KEY: '支付宝公钥',
    NOTIFY_URL: 'https://yourdomain.com/api/payment/alipay/notify',
    ENABLED: true // 改为true
  }
};
```

### 2. 替换模拟实现
```typescript
// src/services/paymentService.ts
private async signPaymentContract(userId: string, method: string, amount: number): Promise<string> {
  // 替换为真实微信/支付宝签约API调用
  if (method === 'wechat') {
    return await this.wechatSignContract(userId, amount);
  } else if (method === 'alipay') {
    return await this.alipaySignContract(userId, amount);
  }
}

private async executeContractPayment(contractId: string, amount: number, description: string) {
  // 替换为真实代扣API调用
  return await this.realPaymentGateway.deduct(contractId, amount, description);
}
```

### 3. 配置分账规则
```typescript
// 配置自动分账
const splitRule = {
  platformAccount: '你的平台账户',
  platformRatio: 0.0007, // 0.07%
  lawyerAccount: '律师账户',
  lawyerRatio: 0.9993 // 99.93%
};
```

## 🚀 测试建议

### 当前可以测试的功能
1. **用户注册登录** - 完整功能
2. **律师搜索筛选** - 完整功能  
3. **咨询创建管理** - 完整功能
4. **聊天通信** - 完整功能
5. **费用计算显示** - 真实逻辑
6. **满意度评价** - 真实逻辑
7. **质量监控** - 部分真实逻辑
8. **支付流程模拟** - 模拟实现

### 测试重点
- 验证所有非支付功能正常工作
- 确认费用计算逻辑正确
- 测试用户体验流程完整性
- 验证数据存储和读取
- 检查导航和页面跳转

## 📝 支付资质申请清单

### 需要准备的材料
- [ ] 营业执照
- [ ] 法人身份证
- [ ] 银行开户许可证
- [ ] ICP备案证书
- [ ] 对公银行账户信息

### 申请流程
1. 微信支付商户平台注册
2. 支付宝开放平台应用创建
3. 提交资质审核 (1-7工作日)
4. 获取商户号和密钥
5. 配置回调地址和分账规则

## 💡 建议

当前应用已经为支付功能预留了完整的接口空间，你可以：

1. **先测试其他功能** - 验证核心业务逻辑
2. **收集用户反馈** - 优化用户体验
3. **准备支付资质** - 并行申请支付权限
4. **无缝切换** - 资质到位后快速上线支付功能

这样既不影响当前测试，又为未来支付功能做好了充分准备。
