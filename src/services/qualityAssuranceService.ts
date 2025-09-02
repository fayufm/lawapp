// 质量保障服务 - 律师服务质量监控和用户保护
// TODO: 集成AI内容分析和第三方仲裁系统

export interface ServiceQualityMetrics {
  lawyerId: string;
  satisfactionRate: number; // 满意度 0-1
  responseTime: number; // 平均响应时间(分钟)
  completionRate: number; // 服务完成率
  complaintCount: number; // 投诉次数
  creditScore: number; // 信用分数 0-100
  level: 'trainee' | 'junior' | 'senior' | 'expert'; // 律师等级
}

export interface UserCreditProfile {
  userId: string;
  creditLevel: 'A' | 'B' | 'C' | 'D';
  complaintHistory: ComplaintRecord[];
  paymentHistory: PaymentRecord[];
  cooperationScore: number; // 配合度分数 0-100
  trustScore: number; // 信任度分数 0-100
}

export interface ComplaintRecord {
  id: string;
  userId: string;
  lawyerId: string;
  consultationId: string;
  reason: string;
  evidence: string[];
  status: 'pending' | 'investigating' | 'resolved' | 'rejected';
  severity: 'low' | 'medium' | 'high';
  resolution: string;
  createdAt: Date;
  resolvedAt?: Date;
}

export interface PaymentRecord {
  orderId: string;
  amount: number;
  status: 'completed' | 'disputed' | 'refunded';
  satisfactionRating: number;
  createdAt: Date;
}

class QualityAssuranceService {
  private readonly SATISFACTION_THRESHOLD = 0.7; // 满意度阈值
  private readonly COMPLAINT_LIMIT = 5; // 月投诉限制

  /**
   * 评估律师服务质量
   */
  async evaluateLawyerQuality(lawyerId: string): Promise<ServiceQualityMetrics> {
    // TODO: 从数据库获取律师历史数据
    const mockMetrics: ServiceQualityMetrics = {
      lawyerId,
      satisfactionRate: 0.85,
      responseTime: 15,
      completionRate: 0.92,
      complaintCount: 2,
      creditScore: 85,
      level: 'senior'
    };

    return mockMetrics;
  }

  /**
   * 用户信用评估
   */
  async assessUserCredit(userId: string): Promise<UserCreditProfile> {
    // TODO: 从数据库获取用户历史记录
    const mockProfile: UserCreditProfile = {
      userId,
      creditLevel: 'A',
      complaintHistory: [],
      paymentHistory: [],
      cooperationScore: 90,
      trustScore: 95
    };

    return mockProfile;
  }

  /**
   * 检测恶意投诉
   */
  async detectMaliciousComplaint(userId: string, complaintData: any): Promise<{
    isMalicious: boolean;
    confidence: number;
    reasons: string[];
  }> {
    const userCredit = await this.assessUserCredit(userId);
    const recentComplaints = await this.getRecentComplaints(userId, 30); // 30天内投诉

    const reasons: string[] = [];
    let suspiciousScore = 0;

    // 检测投诉频率
    if (recentComplaints.length > this.COMPLAINT_LIMIT) {
      reasons.push('投诉频率异常');
      suspiciousScore += 30;
    }

    // 检测用户信用等级
    if (userCredit.creditLevel === 'D') {
      reasons.push('用户信用等级较低');
      suspiciousScore += 25;
    }

    // TODO: AI内容分析投诉理由合理性
    const contentAnalysis = await this.analyzeComplaintContent(complaintData.reason);
    if (contentAnalysis.suspiciousScore > 0.7) {
      reasons.push('投诉内容可疑');
      suspiciousScore += contentAnalysis.suspiciousScore * 30;
    }

    return {
      isMalicious: suspiciousScore > 50,
      confidence: suspiciousScore / 100,
      reasons
    };
  }

  /**
   * 处理服务投诉
   */
  async handleComplaint(
    userId: string,
    lawyerId: string,
    consultationId: string,
    reason: string,
    evidence: string[]
  ): Promise<ComplaintRecord> {
    // 检测恶意投诉
    const maliciousCheck = await this.detectMaliciousComplaint(userId, { reason });
    
    const complaint: ComplaintRecord = {
      id: this.generateId(),
      userId,
      lawyerId,
      consultationId,
      reason,
      evidence,
      status: maliciousCheck.isMalicious ? 'rejected' : 'pending',
      severity: this.assessComplaintSeverity(reason),
      resolution: maliciousCheck.isMalicious ? '检测为恶意投诉，自动驳回' : '',
      createdAt: new Date(),
      resolvedAt: maliciousCheck.isMalicious ? new Date() : undefined
    };

    // 如果不是恶意投诉，启动调解流程
    if (!maliciousCheck.isMalicious) {
      await this.initiateMediation(complaint);
    } else {
      // 恶意投诉，降低用户信用
      await this.penalizeUser(userId, 'malicious_complaint');
    }

    return complaint;
  }

  /**
   * 计算满意度付费比例
   */
  calculateSatisfactionPayment(rating: number): {
    paymentRatio: number;
    platformFeeRatio: number;
  } {
    let paymentRatio = 0;
    
    switch(rating) {
      case 5: paymentRatio = 1.0; break;   // 100%
      case 4: paymentRatio = 0.8; break;   // 80%
      case 3: paymentRatio = 0.6; break;   // 60%
      case 2: paymentRatio = 0.3; break;   // 30%
      case 1: paymentRatio = 0.0; break;   // 0%
      default: paymentRatio = 0.6; break;  // 默认60%
    }

    return {
      paymentRatio,
      platformFeeRatio: paymentRatio > 0 ? 0.0007 : 0 // 只有付费时才收佣金
    };
  }

  /**
   * 新手律师扶持评估
   */
  async evaluateTraineeSupport(lawyerId: string): Promise<{
    supportLevel: 'high' | 'medium' | 'low';
    subsidyRatio: number; // 平台补贴比例
    exposureBonus: number; // 曝光加成
    mentorRequired: boolean; // 是否需要导师
  }> {
    const metrics = await this.evaluateLawyerQuality(lawyerId);
    const practiceMonths = await this.getLawyerPracticeMonths(lawyerId);

    if (practiceMonths <= 6) {
      return {
        supportLevel: 'high',
        subsidyRatio: 0.3, // 30%补贴
        exposureBonus: 0.5, // 50%曝光加成
        mentorRequired: true
      };
    } else if (practiceMonths <= 12) {
      return {
        supportLevel: 'medium',
        subsidyRatio: 0.2, // 20%补贴
        exposureBonus: 0.3, // 30%曝光加成
        mentorRequired: true
      };
    } else if (practiceMonths <= 24) {
      return {
        supportLevel: 'low',
        subsidyRatio: 0.1, // 10%补贴
        exposureBonus: 0.1, // 10%曝光加成
        mentorRequired: false
      };
    } else {
      return {
        supportLevel: 'low',
        subsidyRatio: 0,
        exposureBonus: 0,
        mentorRequired: false
      };
    }
  }

  // 私有方法 - 模拟实现
  private async getRecentComplaints(userId: string, days: number): Promise<ComplaintRecord[]> {
    // TODO: 从数据库查询
    return [];
  }

  private async analyzeComplaintContent(content: string): Promise<{ suspiciousScore: number }> {
    // TODO: 集成AI内容分析
    // 模拟分析结果
    const suspiciousKeywords = ['骗子', '垃圾', '退钱', '不专业'];
    const hasKeywords = suspiciousKeywords.some(keyword => content.includes(keyword));
    return { suspiciousScore: hasKeywords ? 0.8 : 0.2 };
  }

  private assessComplaintSeverity(reason: string): 'low' | 'medium' | 'high' {
    const highSeverityKeywords = ['欺诈', '违法', '泄露隐私'];
    const mediumSeverityKeywords = ['敷衍', '不专业', '态度差'];
    
    if (highSeverityKeywords.some(keyword => reason.includes(keyword))) {
      return 'high';
    } else if (mediumSeverityKeywords.some(keyword => reason.includes(keyword))) {
      return 'medium';
    } else {
      return 'low';
    }
  }

  private async initiateMediation(complaint: ComplaintRecord): Promise<void> {
    // TODO: 启动调解流程
    console.log(`[模拟调解] 启动投诉调解流程: ${complaint.id}`);
  }

  private async penalizeUser(userId: string, reason: string): Promise<void> {
    // TODO: 降低用户信用分数
    console.log(`[模拟处罚] 用户 ${userId} 因 ${reason} 被降低信用分数`);
  }

  private async getLawyerPracticeMonths(lawyerId: string): Promise<number> {
    // TODO: 从数据库获取律师执业时间
    return 8; // 模拟8个月执业经验
  }

  private generateId(): string {
    return `qa_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

export const qualityAssuranceService = new QualityAssuranceService();
