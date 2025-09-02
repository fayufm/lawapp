// API 服务层
import { User, LawyerProfile, ClientProfile, ConsultationRequest, Message } from '../types';
import { API_ENDPOINTS } from '../constants';
import { NetworkManager, withRetry, OfflineCache } from '../utils/networkUtils';
import { SecureStorageManager, LocalStorageManager } from '../utils/storageUtils';

// 模拟 API 延迟
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// 模拟数据
const mockLawyers: LawyerProfile[] = [
  {
    id: '1',
    email: 'zhang.lawyer@example.com',
    name: '张建华',
    phone: '13800138001',
    userType: 'lawyer',
    licenseNumber: 'A12345678',
    specialties: ['民事纠纷', '合同法', '债权债务'],
    experience: 8,
    education: '北京大学法学院',
    firm: '北京德恒律师事务所',
    location: {
      city: '北京',
      district: '朝阳区',
      address: '朝阳区建国门外大街甲14号',
    },
    rating: 4.8,
    reviewCount: 156,
    hourlyRate: 500,
    bio: '专业处理民事纠纷和合同法相关案件，拥有丰富的诉讼经验和调解技巧。曾成功代理多起重大商事纠纷案件，深受客户信赖。',
    verified: true,
    availableHours: {
      monday: [{ start: '09:00', end: '18:00' }],
      tuesday: [{ start: '09:00', end: '18:00' }],
      wednesday: [{ start: '09:00', end: '18:00' }],
      thursday: [{ start: '09:00', end: '18:00' }],
      friday: [{ start: '09:00', end: '17:00' }],
    },
    createdAt: new Date('2020-01-15'),
  },
  {
    id: '2',
    email: 'li.lawyer@example.com',
    name: '李明',
    phone: '13800138002',
    userType: 'lawyer',
    licenseNumber: 'B87654321',
    specialties: ['刑事辩护', '交通事故', '行政诉讼'],
    experience: 12,
    education: '清华大学法学院',
    firm: '上海锦天城律师事务所',
    location: {
      city: '上海',
      district: '浦东新区',
      address: '浦东新区陆家嘴环路1000号',
    },
    rating: 4.9,
    reviewCount: 203,
    hourlyRate: 800,
    bio: '刑事辩护专家，成功处理多起重大刑事案件。擅长交通事故处理和行政诉讼，具有深厚的法律功底和丰富的实战经验。',
    verified: true,
    availableHours: {
      monday: [{ start: '08:30', end: '19:00' }],
      tuesday: [{ start: '08:30', end: '19:00' }],
      wednesday: [{ start: '08:30', end: '19:00' }],
      thursday: [{ start: '08:30', end: '19:00' }],
      friday: [{ start: '08:30', end: '18:00' }],
      saturday: [{ start: '09:00', end: '17:00' }],
    },
    createdAt: new Date('2018-03-20'),
  },
  {
    id: '3',
    email: 'wang.lawyer@example.com',
    name: '王芳',
    phone: '13800138003',
    userType: 'lawyer',
    licenseNumber: 'C11223344',
    specialties: ['婚姻家庭', '房产纠纷', '继承法'],
    experience: 6,
    education: '中国政法大学',
    firm: '广州金鹏律师事务所',
    location: {
      city: '广州',
      district: '天河区',
      address: '天河区珠江新城华夏路1号',
    },
    rating: 4.7,
    reviewCount: 89,
    hourlyRate: 400,
    bio: '专注婚姻家庭法律服务，在房产纠纷和遗产继承方面有丰富经验。以细致耐心的服务态度和专业的法律知识赢得客户好评。',
    verified: true,
    availableHours: {
      monday: [{ start: '09:00', end: '18:00' }],
      tuesday: [{ start: '09:00', end: '18:00' }],
      thursday: [{ start: '09:00', end: '18:00' }],
      friday: [{ start: '09:00', end: '18:00' }],
      saturday: [{ start: '10:00', end: '16:00' }],
    },
    createdAt: new Date('2021-06-10'),
  },
];

const mockConsultations: ConsultationRequest[] = [
  {
    id: '1',
    clientId: 'client1',
    clientName: '张三',
    title: '劳动合同纠纷咨询',
    description: '公司无故辞退，未支付经济补偿金，需要法律援助处理劳动争议。',
    category: '劳动法',
    urgency: 'urgent',
    budget: { min: 300, max: 500 },
    status: 'pending',
    createdAt: new Date(),
  },
  {
    id: '2',
    clientId: 'client2',
    clientName: '李四',
    title: '交通事故理赔咨询',
    description: '发生交通事故，对方全责但保险公司理赔有争议，需要专业律师协助处理。',
    category: '交通事故',
    urgency: 'normal',
    budget: { min: 600, max: 800 },
    status: 'pending',
    createdAt: new Date(Date.now() - 86400000), // 1天前
  },
];

// 认证服务
export const authService = {
  async login(email: string, password: string): Promise<User> {
    await delay(1000);
    
    // 模拟登录验证
    if (email && password) {
      const mockUser: User = {
        id: '1',
        email,
        name: email.includes('lawyer') ? '张律师' : '普通用户',
        phone: '13800138000',
        userType: email.includes('lawyer') ? 'lawyer' : 'client',
        createdAt: new Date(),
      };
      return mockUser;
    }
    
    throw new Error('邮箱或密码错误');
  },

  async register(userData: Partial<User>, userType: 'lawyer' | 'client'): Promise<User> {
    await delay(1500);
    
    const newUser: User = {
      id: Date.now().toString(),
      email: userData.email || '',
      name: userData.name || '',
      phone: userData.phone || '',
      userType,
      createdAt: new Date(),
    };
    
    return newUser;
  },

  async logout(): Promise<void> {
    await delay(500);
    // 清理本地存储等操作
  },
};

// 律师服务
export const lawyerService = {
  async getLawyers(filters?: {
    specialty?: string;
    city?: string;
    minRating?: number;
    maxRate?: number;
  }): Promise<LawyerProfile[]> {
    await delay(800);
    
    let filteredLawyers = [...mockLawyers];
    
    if (filters?.specialty) {
      filteredLawyers = filteredLawyers.filter(lawyer =>
        lawyer.specialties.includes(filters.specialty!)
      );
    }
    
    if (filters?.city) {
      filteredLawyers = filteredLawyers.filter(lawyer =>
        lawyer.location.city === filters.city
      );
    }
    
    if (filters?.minRating) {
      filteredLawyers = filteredLawyers.filter(lawyer =>
        lawyer.rating >= filters.minRating!
      );
    }
    
    if (filters?.maxRate) {
      filteredLawyers = filteredLawyers.filter(lawyer =>
        lawyer.hourlyRate <= filters.maxRate!
      );
    }
    
    return filteredLawyers;
  },

  async getLawyerById(id: string): Promise<LawyerProfile | null> {
    await delay(500);
    return mockLawyers.find(lawyer => lawyer.id === id) || null;
  },

  async searchLawyers(query: string): Promise<LawyerProfile[]> {
    await delay(600);
    
    const searchTerm = query.toLowerCase();
    return mockLawyers.filter(lawyer =>
      lawyer.name.toLowerCase().includes(searchTerm) ||
      lawyer.specialties.some(specialty => 
        specialty.toLowerCase().includes(searchTerm)
      ) ||
      lawyer.firm.toLowerCase().includes(searchTerm)
    );
  },

  async getNearbyLawyers(lat: number, lng: number, radius: number = 10): Promise<LawyerProfile[]> {
    await delay(1000);
    // 模拟基于地理位置的搜索
    return mockLawyers.slice(0, 2);
  },

  async updateLawyerProfile(id: string, profileData: Partial<LawyerProfile>): Promise<LawyerProfile> {
    await delay(1000);
    
    const existingLawyer = mockLawyers.find(lawyer => lawyer.id === id);
    if (!existingLawyer) {
      throw new Error('律师不存在');
    }
    
    const updatedLawyer = { ...existingLawyer, ...profileData };
    return updatedLawyer;
  },

  async getRecommendedLawyers(): Promise<LawyerProfile[]> {
    await delay(800);
    // 返回推荐律师列表，按评分排序
    return mockLawyers.sort((a, b) => b.rating - a.rating);
  },
};

// 咨询服务
export const consultationService = {
  async getConsultations(lawyerId?: string): Promise<ConsultationRequest[]> {
    await delay(700);
    return mockConsultations;
  },

  async getLawyerRequests(lawyerId: string): Promise<ConsultationRequest[]> {
    await delay(700);
    return mockConsultations.filter(req => req.lawyerId === lawyerId);
  },

  async getClientRequests(clientId: string): Promise<ConsultationRequest[]> {
    await delay(700);
    return mockConsultations.filter(req => req.clientId === clientId);
  },

  async createConsultation(consultation: Omit<ConsultationRequest, 'id' | 'createdAt' | 'status'>): Promise<ConsultationRequest> {
    await delay(1000);
    
    const newConsultation: ConsultationRequest = {
      ...consultation,
      id: Date.now().toString(),
      status: 'pending',
      createdAt: new Date(),
    };
    
    return newConsultation;
  },

  async createRequest(consultation: Omit<ConsultationRequest, 'id' | 'createdAt' | 'status'>): Promise<ConsultationRequest> {
    return this.createConsultation(consultation);
  },

  async updateConsultationStatus(id: string, status: ConsultationRequest['status']): Promise<void> {
    await delay(500);
    // 更新咨询状态
  },

  async updateRequestStatus(id: string, status: ConsultationRequest['status']): Promise<void> {
    return this.updateConsultationStatus(id, status);
  },

  async acceptConsultation(consultationId: string, lawyerId: string): Promise<void> {
    await delay(800);
    // 律师接受咨询请求
  },
};

// 消息服务
export const messageService = {
  async getConversations(userId: string): Promise<any[]> {
    await delay(600);
    
    return [
      {
        id: '1',
        participantId: '2',
        participantName: '张律师',
        participantAvatar: null,
        lastMessage: '好的，我会尽快为您处理这个案件',
        lastMessageTime: new Date(),
        unreadCount: 2,
      },
      {
        id: '2',
        participantId: '3',
        participantName: '李律师',
        participantAvatar: null,
        lastMessage: '请您提供更多相关材料',
        lastMessageTime: new Date(Date.now() - 86400000),
        unreadCount: 0,
      },
    ];
  },

  async getMessages(conversationId: string): Promise<Message[]> {
    await delay(500);
    
    return [
      {
        id: '1',
        consultationId: conversationId,
        senderId: '2',
        content: '您好，我已经收到您的咨询请求',
        type: 'text',
        timestamp: new Date(Date.now() - 3600000),
        createdAt: new Date(Date.now() - 3600000),
        read: true,
      },
      {
        id: '2',
        consultationId: conversationId,
        senderId: '1',
        content: '谢谢您，请问这种情况应该如何处理？',
        type: 'text',
        timestamp: new Date(Date.now() - 1800000),
        createdAt: new Date(Date.now() - 1800000),
        read: true,
      },
    ];
  },

  async sendMessage(message: Omit<Message, 'id' | 'timestamp' | 'read'>): Promise<Message> {
    await delay(300);
    
    const newMessage: Message = {
      ...message,
      id: Date.now().toString(),
      timestamp: new Date(),
      read: false,
    };
    
    return newMessage;
  },
};
