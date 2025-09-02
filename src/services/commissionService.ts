import { Commission, Bid, CommissionAgreement, ProgressTracker } from '../types/commission';

// 模拟API服务 - 实际开发中应替换为真实的API调用
class CommissionService {
  // 获取我的委托列表
  async getMyCommissions(userId: string): Promise<Commission[]> {
    // TODO: 实现真实API调用
    return new Promise((resolve) => {
      setTimeout(() => {
        const mockCommissions: Commission[] = [
          {
            id: 'comm1',
            title: '合同纠纷咨询',
            description: '关于租赁合同的法律问题需要专业律师指导',
            category: 'civil',
            budgetMin: 3000,
            budgetMax: 8000,
            deadline: new Date('2025-09-15'),
            urgency: 'high',
            location: { city: '北京市', district: '朝阳区' },
            status: 'bidding',
            clientId: userId,
            createdAt: new Date('2025-09-01'),
            updatedAt: new Date('2025-09-01'),
            bidCount: 3,
          },
          {
            id: 'comm2',
            title: '劳动争议处理',
            description: '公司违法解除劳动合同，需要法律援助',
            category: 'labor',
            budgetMin: 5000,
            budgetMax: 12000,
            deadline: new Date('2025-09-20'),
            urgency: 'medium',
            location: { city: '上海市', district: '浦东新区' },
            status: 'in_progress',
            clientId: userId,
            createdAt: new Date('2025-08-28'),
            updatedAt: new Date('2025-09-02'),
            bidCount: 5,
          },
        ];
        resolve(mockCommissions);
      }, 1000);
    });
  }

  // 获取可接委托列表（律师端）
  async getAvailableCommissions(): Promise<Commission[]> {
    // TODO: 实现真实API调用
    return new Promise((resolve) => {
      setTimeout(() => {
        const mockCommissions: Commission[] = [
          {
            id: 'comm3',
            title: '知识产权保护',
            description: '商标侵权案件需要专业律师代理',
            category: 'commercial',
            budgetMin: 8000,
            budgetMax: 15000,
            deadline: new Date('2025-09-25'),
            urgency: 'high',
            location: { city: '深圳市', district: '南山区' },
            status: 'bidding',
            clientId: 'client1',
            createdAt: new Date('2025-09-02'),
            updatedAt: new Date('2025-09-02'),
            bidCount: 2,
          },
          {
            id: 'comm4',
            title: '婚姻财产分割',
            description: '离婚案件中的财产分割问题咨询',
            category: 'family',
            budgetMin: 4000,
            budgetMax: 10000,
            deadline: new Date('2025-09-18'),
            urgency: 'medium',
            location: { city: '广州市', district: '天河区' },
            status: 'bidding',
            clientId: 'client2',
            createdAt: new Date('2025-09-01'),
            updatedAt: new Date('2025-09-01'),
            bidCount: 4,
          },
        ];
        resolve(mockCommissions);
      }, 1000);
    });
  }

  // 获取委托详情
  async getCommissionDetail(commissionId: string): Promise<Commission> {
    // TODO: 实现真实API调用
    return new Promise((resolve) => {
      setTimeout(() => {
        const mockCommission: Commission = {
          id: commissionId,
          title: '合同纠纷咨询',
          description: '关于租赁合同的法律问题需要专业律师指导。具体情况：1. 房东提前解除合同 2. 押金不予退还 3. 需要法律维权建议',
          category: 'civil',
          budgetMin: 3000,
          budgetMax: 8000,
          deadline: new Date('2025-09-15'),
          urgency: 'high',
          location: '北京市朝阳区',
          status: 'bidding',
          clientId: 'client1',
          createdAt: new Date('2025-09-01'),
          updatedAt: new Date('2025-09-01'),
          bidCount: 3,
        };
        resolve(mockCommission);
      }, 800);
    });
  }

  // 获取委托投标列表
  async getCommissionBids(commissionId: string): Promise<Bid[]> {
    // TODO: 实现真实API调用
    return new Promise((resolve) => {
      setTimeout(() => {
        const mockBids: Bid[] = [
          {
            id: 'bid1',
            commissionId,
            lawyerId: 'lawyer1',
            lawyerName: '张律师',
            lawyerAvatar: 'https://example.com/avatar1.jpg',
            quotedPrice: 5000,
            estimatedDuration: '2-3周',
            proposal: '我有5年合同纠纷处理经验，成功率95%以上。将为您提供专业的法律分析和维权方案。',
            paymentSchedule: [
              {
                id: 'pay1',
                agreementId: '',
                amount: 2500,
                dueDate: new Date('2025-09-05'),
                type: 'advance',
                description: '预付款（50%）',
                status: 'pending',
              },
              {
                id: 'pay2',
                agreementId: '',
                amount: 2500,
                dueDate: new Date('2025-09-20'),
                type: 'final',
                description: '尾款（50%）',
                status: 'pending',
              },
            ],
            status: 'pending',
            submittedAt: new Date('2025-09-02'),
          },
          {
            id: 'bid2',
            commissionId,
            lawyerId: 'lawyer2',
            lawyerName: '李律师',
            lawyerAvatar: 'https://example.com/avatar2.jpg',
            quotedPrice: 6000,
            estimatedDuration: '3-4周',
            proposal: '专业处理房屋租赁纠纷，有丰富的诉讼和调解经验。提供全程跟踪服务。',
            paymentSchedule: [
              {
                id: 'pay3',
                agreementId: '',
                amount: 3000,
                dueDate: new Date('2025-09-05'),
                type: 'advance',
                description: '预付款（50%）',
                status: 'pending',
              },
              {
                id: 'pay4',
                agreementId: '',
                amount: 3000,
                dueDate: new Date('2025-09-25'),
                type: 'final',
                description: '尾款（50%）',
                status: 'pending',
              },
            ],
            status: 'pending',
            submittedAt: new Date('2025-09-02'),
          },
        ];
        resolve(mockBids);
      }, 600);
    });
  }

  // 提交投标
  async submitBid(bidData: Omit<Bid, 'id' | 'submittedAt' | 'status'>): Promise<string> {
    // TODO: 实现真实API调用
    return new Promise((resolve) => {
      setTimeout(() => {
        const bidId = `bid_${Date.now()}`;
        resolve(bidId);
      }, 1000);
    });
  }

  // 接受投标
  async acceptBid(bidId: string): Promise<string> {
    // TODO: 实现真实API调用
    return new Promise((resolve) => {
      setTimeout(() => {
        const agreementId = `agreement_${bidId}_${Date.now()}`;
        resolve(agreementId);
      }, 1000);
    });
  }

  // 获取协议详情
  async getAgreement(agreementId: string): Promise<CommissionAgreement> {
    // TODO: 实现真实API调用
    return new Promise((resolve) => {
      setTimeout(() => {
        const mockAgreement: CommissionAgreement = {
          id: agreementId,
          commissionId: 'comm1',
          bidId: 'bid1',
          clientId: 'client1',
          lawyerId: 'lawyer1',
          terms: '本协议约定律师为委托人提供合同纠纷法律服务，包括但不限于：\n1. 合同条款分析\n2. 法律风险评估\n3. 维权方案制定\n4. 必要时提供诉讼代理服务',
          totalAmount: 5000,
          status: 'pending_client_signature',
          createdAt: new Date('2025-09-02'),
          clientSignature: undefined,
          lawyerSignature: undefined,
        };
        resolve(mockAgreement);
      }, 800);
    });
  }

  // 签署协议
  async signAgreement(agreementId: string, signatureData: any): Promise<void> {
    // TODO: 实现真实API调用
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve();
      }, 1000);
    });
  }

  // 获取进度跟踪
  async getProgressTracker(commissionId: string): Promise<ProgressTracker> {
    // TODO: 实现真实API调用
    return new Promise((resolve) => {
      setTimeout(() => {
        const mockProgress: ProgressTracker = {
          id: `progress_${commissionId}`,
          commissionId,
          overallProgress: 60,
          currentStage: '案件分析',
          milestones: [
            {
              id: 'milestone1',
              title: '接受委托',
              description: '确认委托关系，签署服务协议',
              status: 'completed',
              dueDate: new Date('2025-09-03'),
              completedAt: new Date('2025-09-03'),
              notes: '协议已签署，服务正式开始',
              documents: [],
              paymentTrigger: false,
            },
            {
              id: 'milestone2',
              title: '案件分析',
              description: '分析案件材料，制定法律策略',
              status: 'in_progress',
              dueDate: new Date('2025-09-08'),
              completedAt: null,
              notes: '正在审查合同条款和相关证据材料',
              documents: [],
              paymentTrigger: false,
            },
            {
              id: 'milestone3',
              title: '法律方案',
              description: '提供详细的法律解决方案',
              status: 'pending',
              dueDate: new Date('2025-09-12'),
              completedAt: null,
              notes: '',
              documents: [],
              paymentTriggered: true,
            },
            {
              id: 'milestone4',
              title: '执行跟进',
              description: '协助执行法律方案，跟进进展',
              status: 'pending',
              dueDate: new Date('2025-09-18'),
              completedAt: null,
              notes: '',
              documents: [],
              paymentTrigger: false,
            },
          ],
          createdAt: new Date('2025-09-03'),
          updatedAt: new Date('2025-09-03'),
        };
        resolve(mockProgress);
      }, 800);
    });
  }

  // 更新里程碑
  async updateMilestone(milestoneId: string, updateData: {
    status?: 'pending' | 'in_progress' | 'completed';
    notes?: string;
    documents?: any[];
  }): Promise<void> {
    // TODO: 实现真实API调用
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve();
      }, 1000);
    });
  }

  // 创建委托
  async createCommission(commissionData: Omit<Commission, 'id' | 'createdAt' | 'updatedAt' | 'bidCount'>): Promise<string> {
    // TODO: 实现真实API调用
    return new Promise((resolve) => {
      setTimeout(() => {
        const commissionId = `comm_${Date.now()}`;
        resolve(commissionId);
      }, 1000);
    });
  }
}

export const commissionService = new CommissionService();
export default commissionService;
