// 支付服务 - 后付费模式 (预留接口，待支付资质申请后实现)
// TODO: 集成微信支付和支付宝后替换模拟实现

import { PaymentSchedule, PaymentRequest, PaymentResult } from '../types/commission';

export interface PaymentOrder {
  id: string;
  userId: string;
  lawyerId: string;
  consultationId: string;
  amount: number;
  platformFee: number;
  lawyerAmount: number;
  status: 'pending' | 'authorized' | 'completed' | 'failed';
  paymentMethod: 'wechat' | 'alipay' | 'bank';
  createdAt: Date;
  paidAt?: Date;
}

export interface PaymentAuthorization {
  id: string;
  userId: string;
  paymentMethod: string;
  contractId: string; // 微信/支付宝的代扣协议号
  maxAmount: number; // 单次最大扣款金额
  status: 'active' | 'expired' | 'cancelled';
  expiresAt: Date;
}

class PaymentService {
  private readonly PLATFORM_FEE_RATE = 0.0007; // 0.07%

  /**
   * 计算平台佣金和律师收入
   */
  calculateFees(totalAmount: number) {
    const platformFee = Math.round(totalAmount * this.PLATFORM_FEE_RATE * 100) / 100;
    const lawyerAmount = totalAmount - platformFee;
    
    return {
      totalAmount,
      platformFee,
      lawyerAmount
    };
  }

  /**
   * 创建支付授权 (用户同意后付费)
   */
  async createPaymentAuthorization(
    userId: string, 
    paymentMethod: 'wechat' | 'alipay',
    maxAmount: number = 10000
  ): Promise<PaymentAuthorization> {
    // 调用微信/支付宝签约API
    const contractId = await this.signPaymentContract(userId, paymentMethod, maxAmount);
    
    return {
      id: this.generateId(),
      userId,
      paymentMethod,
      contractId,
      maxAmount,
      status: 'active',
      expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) // 1年有效期
    };
  }

  /**
   * 服务完成后执行扣款
   */
  async executePayment(
    consultationId: string,
    amount: number,
    userId: string,
    lawyerId: string
  ): Promise<PaymentOrder> {
    const fees = this.calculateFees(amount);
    
    // 获取用户的支付授权
    const authorization = await this.getUserPaymentAuth(userId);
    if (!authorization || authorization.status !== 'active') {
      throw new Error('用户未授权支付或授权已过期');
    }

    // 检查金额是否超过授权限额
    if (amount > authorization.maxAmount) {
      throw new Error('支付金额超过授权限额');
    }

    // 执行代扣
    const paymentResult = await this.executeContractPayment(
      authorization.contractId,
      amount,
`法咨服务 - ${consultationId}`
    );

    const order: PaymentOrder = {
      id: this.generateId(),
      userId,
      lawyerId,
      consultationId,
      amount: fees.totalAmount,
      platformFee: fees.platformFee,
      lawyerAmount: fees.lawyerAmount,
      status: paymentResult.success ? 'completed' : 'failed',
      paymentMethod: authorization.paymentMethod as any,
      createdAt: new Date(),
      paidAt: paymentResult.success ? new Date() : undefined
    };

    // 如果支付成功，转账给律师
    if (paymentResult.success) {
      await this.transferToLawyer(lawyerId, fees.lawyerAmount);
    }

    return order;
  }

  /**
   * 分期付款模式
   */
  async createInstallmentPlan(
    consultationId: string,
    totalAmount: number,
    installments: number = 3
  ) {
    const installmentAmount = Math.round(totalAmount / installments * 100) / 100;
    const fees = this.calculateFees(installmentAmount);

    return {
      totalAmount,
      installments,
      installmentAmount,
      platformFeePerInstallment: fees.platformFee,
      schedule: [
        { stage: '咨询开始', percentage: 30, amount: totalAmount * 0.3 },
        { stage: '中期进展', percentage: 40, amount: totalAmount * 0.4 },
        { stage: '服务完成', percentage: 30, amount: totalAmount * 0.3 }
      ]
    };
  }

  /**
   * 信用评估 (决定是否允许后付费)
   */
  async assessUserCredit(userId: string): Promise<{
    approved: boolean;
    maxCreditAmount: number;
    reason?: string;
  }> {
    // 简单的信用评估逻辑
    const user = await this.getUserProfile(userId);
    const paymentHistory = await this.getUserPaymentHistory(userId);
    
    // 新用户给予基础信用额度
    if (paymentHistory.length === 0) {
      return {
        approved: true,
        maxCreditAmount: 2000, // 新用户最高2000元
      };
    }

    // 基于历史记录评估
    const successRate = paymentHistory.filter(p => p.status === 'completed').length / paymentHistory.length;
    
    if (successRate >= 0.9) {
      return {
        approved: true,
        maxCreditAmount: 10000, // 优质用户最高1万元
      };
    } else if (successRate >= 0.7) {
      return {
        approved: true,
        maxCreditAmount: 5000,
      };
    } else {
      return {
        approved: false,
        maxCreditAmount: 0,
        reason: '支付记录不良，需要预付费'
      };
    }
  }

  // 私有方法 - 模拟实现，待真实支付接入后替换
  private async signPaymentContract(userId: string, method: string, amount: number): Promise<string> {
    // TODO: 实际调用微信/支付宝签约API
    // 模拟延迟
    await new Promise(resolve => setTimeout(resolve, 1000));
    return `mock_contract_${userId}_${Date.now()}`;
  }

  private async executeContractPayment(contractId: string, amount: number, description: string) {
    // TODO: 实际调用代扣API
    // 模拟支付成功
    await new Promise(resolve => setTimeout(resolve, 2000));
    return { success: true, transactionId: `mock_tx_${Date.now()}` };
  }

  private async transferToLawyer(lawyerId: string, amount: number) {
    // TODO: 实际转账给律师
    // 模拟转账
    console.log(`[模拟转账] ¥${amount} 给律师 ${lawyerId}`);
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  private async getUserPaymentAuth(userId: string): Promise<PaymentAuthorization | null> {
    // 从数据库获取用户支付授权
    return null;
  }

  private async getUserProfile(userId: string) {
    return {};
  }

  private async getUserPaymentHistory(userId: string): Promise<PaymentOrder[]> {
    return [];
  }

  private generateId(): string {
    return `pay_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // 委托支付相关方法
  async getPaymentSchedule(paymentScheduleId: string): Promise<PaymentSchedule> {
    // TODO: 实现真实API调用
    return new Promise((resolve) => {
      setTimeout(() => {
        const mockPayment: PaymentSchedule = {
          id: paymentScheduleId,
          agreementId: 'agreement1',
          amount: 4000,
          dueDate: new Date('2025-09-03'),
          type: 'advance',
          description: '预付款（50%）',
          status: 'pending',
        };
        resolve(mockPayment);
      }, 800);
    });
  }

  async processPayment(paymentRequest: PaymentRequest): Promise<PaymentResult> {
    // TODO: 实现真实支付逻辑
    return new Promise((resolve) => {
      setTimeout(() => {
        const result: PaymentResult = {
          success: true,
          transactionId: `txn_${Date.now()}`,
        };
        resolve(result);
      }, 2000);
    });
  }
}

export const paymentService = new PaymentService();
