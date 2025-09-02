// 导航参数类型定义
import { LawyerProfile, ConsultationRequest } from './index';
import type { StackScreenProps } from '@react-navigation/stack';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';

// 声明全局导航类型
declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}

export type RootStackParamList = {
  // 认证相关页面
  Login: undefined;
  Register: undefined;
  
  // 密码重置相关页面
  ForgotPassword: undefined;
  VerifyResetCode: {
    email: string;
  };
  ResetPassword: {
    email: string;
    verificationCode: string;
  };
  
  // 案件跟踪相关页面
  CaseTracking: undefined;
  AddCase: undefined;
  EditCase: {
    caseId: string;
  };
  
  // 主要导航
  MainTabs: undefined;
  
  // 律师详情
  LawyerDetail: {
    lawyerId: string;
    lawyerName: string;
    lawyerSpecialties: string[];
    lawyerRating: number;
    lawyerExperience: number;
    lawyerLocation: string;
    lawyerBio: string;
    lawyerVerified: boolean;
  };
  
  // 聊天相关
  Chat: undefined;
  ChatDetail: {
    chatId: string;
    chatName: string;
    lawyerId?: string;
    clientId?: string;
  };
  
  // 咨询相关
  CreateConsultation: {
    lawyerId?: string;
  } | undefined;
  
  ConsultationRequests: undefined;
  
  // 个人资料管理
  LawyerProfileManagement: undefined;
  
  // 新增屏幕
  PersonalInfo: undefined;
  Settings: undefined;
  HelpCenter: undefined;
  About: undefined;
  MyCases: undefined;
  FavoriteLawyers: undefined;
  ClientReviews: undefined;
  CaseDetail: {
    caseId: string;
  };
  ConsultationDetail: {
    consultationId: string;
  };
  OnlineSupport: undefined;
  NotificationManagement: undefined;
  LawyerAnalytics: undefined;
  AdvancedSearch: undefined;
  PrivacyPolicy: undefined;
  TermsOfService: undefined;
  LawyerReviews: {
    lawyerId: string;
    lawyerName: string;
  };
  FirmDetail: {
    firmName: string;
    firmDescription: string;
    firmAddress: string;
    firmCertification: string;
    lawyerName: string;
    firmLogo?: string;
  };
  LawyerAttachments: {
    lawyerId: string;
    lawyerName: string;
    attachments: any[];
  };
  
  // 委托相关页面
  Commission: undefined;
  CreateCommission: undefined;
  CommissionDetail: {
    commissionId: string;
  };
  AvailableCommissions: undefined;
  LawyerBidding: {
    commissionId: string;
  };
  CommissionAgreement: {
    agreementId: string;
  };
  CommissionProgress: {
    commissionId: string;
  };
  Payment: {
    paymentScheduleId: string;
  };
  
  // 社区相关页面
  Community: {
    communityType: 'lawyer' | 'client' | 'common';
    communityName: string;
  };
  CreatePost: {
    communityType: 'lawyer' | 'client' | 'common';
  };
  PostDetail: {
    postId: string;
    post?: any; // CommunityPost type
  };
  
  // 用户手册
  UserManual: undefined;
};

export type TabParamList = {
  Home: undefined;
  Search: {
    nearbySearch?: boolean;
    userLocation?: {
      latitude: number;
      longitude: number;
    };
  } | undefined;
  Commission: undefined;
  Chat: undefined;
  Profile: undefined;
};

// 扩展TabParamList以包含所有可导航的屏幕
export type ExtendedTabParamList = TabParamList & RootStackParamList;

// 导航Props类型
export type NavigationProps<T extends keyof RootStackParamList> = StackScreenProps<RootStackParamList, T>;

export type TabNavigationProps<T extends keyof TabParamList> = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, T>,
  StackScreenProps<RootStackParamList>
>;
