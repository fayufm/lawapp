// 案件相关类型定义

export interface CaseEvidence {
  id: string;
  name: string;
  type: 'document' | 'image' | 'video' | 'audio' | 'other';
  uri: string;
  size: number;
  uploadDate: Date;
  description?: string;
}

export interface CaseProgress {
  id: string;
  date: Date;
  title: string;
  description: string;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  createdBy: string; // 用户ID或律师ID
}

export interface CaseInfo {
  id: string;
  caseNumber: string;
  title: string;
  description: string;
  category: string; // 案件类型：民事、刑事、行政等
  status: 'draft' | 'active' | 'closed' | 'archived';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  
  // 当事人信息
  clientId: string;
  clientName: string;
  
  // 律师信息（可选）
  lawyerId?: string;
  lawyerName?: string;
  
  // 时间信息
  createdDate: Date;
  updatedDate: Date;
  courtDate?: Date;
  
  // 案件详情
  evidence: CaseEvidence[];
  progress: CaseProgress[];
  
  // 其他信息
  tags: string[];
  notes?: string;
  isSharedWithLawyer: boolean;
}

export interface CaseFilter {
  status?: CaseInfo['status'];
  category?: string;
  priority?: CaseInfo['priority'];
  dateRange?: {
    start: Date;
    end: Date;
  };
  searchQuery?: string;
}

export interface CaseStats {
  total: number;
  active: number;
  closed: number;
  draft: number;
  highPriority: number;
}
