// 类型定义文件
export * from './navigation';
export * from './community';
export interface User {
  id: string;
  email: string;
  name: string;
  phone: string;
  avatar?: string;
  userType: 'lawyer' | 'client';
  createdAt: Date;
}

// 律师专用信息
export interface LawyerProfile extends User {
  userType: 'lawyer';
  licenseNumber: string;
  specialties: string[];
  experience: number; // 执业年限
  education: string;
  firm: string;
  firmDescription: string;
  firmAddress: string;
  firmCertification: string;
  firmLogo?: string;
  attachments?: LawyerAttachment[];
  location: {
    city: string;
    district: string;
    address: string;
  };
  rating: number;
  reviewCount: number;
  hourlyRate: number;
  bio: string;
  verified: boolean;
  availableHours: {
    [key: string]: { start: string; end: string }[];
  };
}

// 客户专用信息
export interface ClientProfile extends User {
  userType: 'client';
  location?: {
    city: string;
    district: string;
  };
}

// 预算范围
export interface BudgetRange {
  min: number;
  max: number;
}

// 咨询请求
export interface ConsultationRequest {
  id: string;
  clientId: string;
  clientName: string;
  lawyerId?: string;
  lawyerName?: string;
  title: string;
  description: string;
  category: string;
  urgency: 'low' | 'normal' | 'urgent';
  budget: BudgetRange;
  status: 'pending' | 'accepted' | 'in_progress' | 'completed' | 'cancelled';
  preferredLawyer?: string;
  location?: string;
  createdAt: Date;
  updatedAt?: Date;
}

// 聊天消息
export interface Message {
  id: string;
  consultationId: string;
  senderId: string;
  receiverId?: string;
  content: string;
  type: 'text' | 'image' | 'document' | 'link' | 'gif' | 'transfer' | 'photo';
  timestamp: Date;
  createdAt: Date;
  read: boolean;
  metadata?: {
    url?: string;
    fileName?: string;
    fileSize?: number;
    transferAmount?: number;
    transferNote?: string;
    imageCaption?: string;
  };
}

// 评价
export interface Review {
  id: string;
  clientId: string;
  clientName: string;
  lawyerId: string;
  rating: number;
  comment: string;
  createdAt: Date;
}

export interface LawyerAttachment {
  id: string;
  fileName: string;
  fileType: 'pdf' | 'image';
  fileUri: string;
  uploadedAt: Date;
  description?: string;
}
