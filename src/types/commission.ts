// 委托相关类型定义

export interface Commission {
  id: string;
  clientId: string;
  title: string;
  description: string;
  category: 'civil' | 'criminal' | 'commercial' | 'labor' | 'family' | 'administrative' | 'other';
  budget: {
    min: number;
    max: number;
  };
  deadline: Date;
  status: 'published' | 'bidding' | 'assigned' | 'in_progress' | 'completed' | 'cancelled';
  attachments: CommissionAttachment[];
  location?: {
    city: string;
    district: string;
  };
  urgency: 'low' | 'medium' | 'high' | 'urgent';
  createdAt: Date;
  updatedAt: Date;
  bidsCount: number;
  selectedBidId?: string;
}

export interface CommissionAttachment {
  id: string;
  fileName: string;
  fileType: string;
  fileUri: string;
  uploadedAt: Date;
  description?: string;
}

export interface LawyerBid {
  id: string;
  commissionId: string;
  lawyerId: string;
  lawyerName: string;
  lawyerAvatar?: string;
  quotedPrice: number;
  estimatedDuration: number; // 预计处理天数
  proposal: string;
  paymentSchedule: BidPaymentSchedule;
  status: 'pending' | 'accepted' | 'rejected' | 'withdrawn';
  createdAt: Date;
  updatedAt: Date;
}

export interface BidPaymentSchedule {
  advancePayment: number; // 预付款金额
  advancePercentage: number; // 预付款百分比
  progressPayments: ProgressPayment[]; // 进度款
  finalPayment: number; // 尾款金额
  finalPercentage: number; // 尾款百分比
}

export interface ProgressPayment {
  milestone: string;
  amount: number;
  percentage: number;
  description: string;
}

export interface CommissionAgreement {
  id: string;
  commissionId: string;
  clientId: string;
  lawyerId: string;
  bidId: string;
  totalAmount: number;
  paymentSchedule: PaymentSchedule[];
  terms: string;
  specialTerms?: string;
  clientSignature?: ElectronicSignature;
  lawyerSignature?: ElectronicSignature;
  status: 'draft' | 'pending_client_signature' | 'pending_lawyer_signature' | 'signed' | 'cancelled';
  createdAt: Date;
  signedAt?: Date;
  templateId: string;
}

export interface ElectronicSignature {
  signatureData: string; // Base64 encoded signature
  signedAt: Date;
  ipAddress: string;
  deviceInfo: string;
}

export interface PaymentSchedule {
  id: string;
  agreementId: string;
  amount: number;
  dueDate: Date;
  type: 'advance' | 'progress' | 'final';
  description: string;
  milestone?: string;
  status: 'pending' | 'paid' | 'overdue' | 'cancelled';
  paidAt?: Date;
  transactionId?: string;
  paymentMethod?: 'wechat' | 'alipay' | 'bank_transfer';
}

export interface ProgressTracker {
  id: string;
  commissionId: string;
  agreementId: string;
  milestones: Milestone[];
  currentStage: string;
  completionPercentage: number;
  updatedBy: string;
  updatedAt: Date;
  estimatedCompletion: Date;
}

export interface Milestone {
  id: string;
  title: string;
  description: string;
  dueDate: Date;
  status: 'pending' | 'in_progress' | 'completed' | 'delayed' | 'cancelled';
  completedAt?: Date;
  documents: MilestoneDocument[];
  notes?: string;
  paymentTriggered?: boolean; // 是否触发付款
}

export interface MilestoneDocument {
  id: string;
  fileName: string;
  fileType: string;
  fileUri: string;
  uploadedAt: Date;
  uploadedBy: string;
  description?: string;
}

export interface CommissionNotification {
  id: string;
  userId: string;
  commissionId: string;
  type: 'new_bid' | 'bid_accepted' | 'payment_due' | 'milestone_updated' | 'agreement_signed';
  title: string;
  message: string;
  isRead: boolean;
  createdAt: Date;
}

export interface PaymentRequest {
  paymentScheduleId: string;
  amount: number;
  paymentMethod: 'wechat' | 'alipay' | 'bank_transfer';
}

export interface PaymentResult {
  success: boolean;
  transactionId?: string;
  errorMessage?: string;
}

export interface AgreementTemplate {
  id: string;
  name: string;
  category: string;
  content: string;
  variables: TemplateVariable[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface TemplateVariable {
  key: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'boolean';
  required: boolean;
  defaultValue?: string;
}

// 委托筛选条件
export interface CommissionFilter {
  category?: string[];
  budgetMin?: number;
  budgetMax?: number;
  urgency?: string[];
  location?: {
    city?: string;
    district?: string;
  };
  status?: string[];
  dateRange?: {
    start: Date;
    end: Date;
  };
}

// 委托统计数据
export interface CommissionStats {
  total: number;
  published: number;
  bidding: number;
  assigned: number;
  inProgress: number;
  completed: number;
  cancelled: number;
  averageBudget: number;
  averageCompletionTime: number;
}

// 支付相关
export interface PaymentRequest {
  paymentScheduleId: string;
  amount: number;
  paymentMethod: 'wechat' | 'alipay' | 'bank_transfer';
  returnUrl?: string;
}

export interface PaymentResult {
  success: boolean;
  transactionId?: string;
  errorMessage?: string;
  paymentUrl?: string; // 用于跳转到支付页面
}

// 评价系统
export interface CommissionReview {
  id: string;
  commissionId: string;
  agreementId: string;
  reviewerId: string;
  revieweeId: string;
  rating: number; // 1-5星
  comment: string;
  aspects: {
    professionalism: number;
    communication: number;
    efficiency: number;
    quality: number;
  };
  createdAt: Date;
}
