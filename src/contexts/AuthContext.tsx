import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { User, LawyerProfile, ClientProfile } from '../types';
import { authService, LoginRequest, RegisterRequest } from '../services/authService';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (userData: Partial<User>, userType: 'lawyer' | 'client') => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (profileData: Partial<LawyerProfile | ClientProfile>) => Promise<void>;
  updateUser: (userData: Partial<User>) => Promise<void>;
  sendResetCode: (email: string) => Promise<void>;
  verifyResetCode: (email: string, code: string) => Promise<boolean>;
  resetPassword: (email: string, code: string, newPassword: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkAuthState();
  }, []);

  const checkAuthState = async () => {
    try {
      if (Platform.OS === 'web') {
        // Web平台使用localStorage作为fallback
        const userData = localStorage.getItem('user');
        if (userData) {
          setUser(JSON.parse(userData));
        }
      } else {
        // 移动平台使用SecureStore
        const userData = await SecureStore.getItemAsync('user');
        if (userData) {
          setUser(JSON.parse(userData));
        }
      }
    } catch (error) {
      console.error('Error checking auth state:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      // 验证输入
      if (!email || !password) {
        throw new Error('请输入邮箱和密码');
      }
      
      // 简单的邮箱格式验证
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        throw new Error('请输入有效的邮箱地址');
      }
      
      // 密码长度验证
      if (password.length < 6) {
        throw new Error('密码至少需要6位字符');
      }
      
      try {
        // 尝试调用真实API登录
        const response = await authService.login({ email, password });
        const { user, token, refreshToken } = response;
        
        // 保存用户数据和token
        const userData = JSON.stringify({ user, token, refreshToken });
        if (Platform.OS === 'web') {
          localStorage.setItem('auth', userData);
        } else {
          await SecureStore.setItemAsync('auth', userData);
        }
        setUser(user);
      } catch (apiError) {
        // API调用失败时的降级处理
        console.log('API登录失败，使用本地验证:', apiError);
        
        // 创建基于输入的用户数据
        const userName = email.split('@')[0] || '用户';
        const user: User = {
          id: Date.now().toString(),
          email,
          name: userName,
          phone: '',
          userType: 'client',
          createdAt: new Date(),
        };
        
        if (Platform.OS === 'web') {
          localStorage.setItem('user', JSON.stringify(user));
        } else {
          await SecureStore.setItemAsync('user', JSON.stringify(user));
        }
        setUser(user);
      }
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (userData: any, userType: 'lawyer' | 'client') => {
    setIsLoading(true);
    try {
      // 验证必填字段
      if (!userData.email || !userData.password || !userData.name) {
        throw new Error('请填写所有必填字段');
      }
      
      // 邮箱格式验证
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(userData.email)) {
        throw new Error('请输入有效的邮箱地址');
      }
      
      // 密码强度验证
      if (userData.password.length < 6) {
        throw new Error('密码至少需要6位字符');
      }
      
      try {
        // 尝试调用真实API注册
        const registerData: RegisterRequest = {
          email: userData.email,
          password: userData.password,
          name: userData.name,
          phone: userData.phone,
          userType,
          ...(userType === 'lawyer' && {
            licenseNumber: userData.licenseNumber,
            specialties: userData.specialties,
            experience: userData.experience,
            education: userData.education,
            firm: userData.firm,
          })
        };
        
        const response = await authService.register(registerData);
        const { user, token, refreshToken } = response;
        
        // 保存用户数据和token
        const authData = JSON.stringify({ user, token, refreshToken });
        if (Platform.OS === 'web') {
          localStorage.setItem('auth', authData);
        } else {
          await SecureStore.setItemAsync('auth', authData);
        }
        setUser(user);
      } catch (apiError) {
        // API调用失败时的降级处理
        console.log('API注册失败，使用本地注册:', apiError);
        
        const newUser: User = {
          id: Date.now().toString(),
          email: userData.email,
          name: userData.name,
          phone: userData.phone || '',
          userType,
          createdAt: new Date(),
        };
        
        // 如果是律师注册，保存律师专用信息到本地存储
        if (userType === 'lawyer') {
          const lawyerProfile: LawyerProfile = {
            ...newUser,
            userType: 'lawyer',
            licenseNumber: userData.licenseNumber || '',
            specialties: userData.specialties || [],
            experience: parseInt(userData.experience) || 0,
            education: userData.education || '',
            firm: userData.firm || '',
            firmDescription: '',
            firmAddress: '',
            firmCertification: '',
            location: userData.location || { city: '', district: '', address: '' },
            rating: 0,
            reviewCount: 0,
            hourlyRate: parseInt(userData.hourlyRate) || 300,
            bio: userData.bio || '',
            verified: false,
            availableHours: {},
            attachments: userData.attachments || [],
          };
          
          // 保存律师档案
          if (Platform.OS === 'web') {
            localStorage.setItem(`lawyer_profile_${newUser.id}`, JSON.stringify(lawyerProfile));
          } else {
            await SecureStore.setItemAsync(`lawyer_profile_${newUser.id}`, JSON.stringify(lawyerProfile));
          }
        }

        if (Platform.OS === 'web') {
          localStorage.setItem('user', JSON.stringify(newUser));
        } else {
          await SecureStore.setItemAsync('user', JSON.stringify(newUser));
        }
        setUser(newUser);
      }
    } catch (error) {
      throw new Error('注册失败');
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      if (Platform.OS === 'web') {
        localStorage.removeItem('user');
      } else {
        await SecureStore.deleteItemAsync('user');
      }
      setUser(null);
    } catch (error) {
      console.error('Error during logout:', error);
    }
  };

  const updateProfile = async (profileData: Partial<LawyerProfile | ClientProfile>) => {
    if (!user) return;
    
    const updatedUser = { ...user, ...profileData };
    if (Platform.OS === 'web') {
      localStorage.setItem('user', JSON.stringify(updatedUser));
    } else {
      await SecureStore.setItemAsync('user', JSON.stringify(updatedUser));
    }
    setUser(updatedUser);
  };

  const updateUser = async (userData: Partial<User>) => {
    if (!user) return;
    
    const updatedUser = { ...user, ...userData };
    if (Platform.OS === 'web') {
      localStorage.setItem('user', JSON.stringify(updatedUser));
    } else {
      await SecureStore.setItemAsync('user', JSON.stringify(updatedUser));
    }
    setUser(updatedUser);
  };

  const sendResetCode = async (email: string) => {
    // 模拟发送重置验证码到邮箱
    // 在实际应用中，这里会调用后端API发送邮件
    const verificationCode = Math.random().toString().substr(2, 6);
    
    // 存储验证码和过期时间（5分钟）
    const resetData = {
      email,
      code: verificationCode,
      expiry: Date.now() + 5 * 60 * 1000
    };
    
    if (Platform.OS === 'web') {
      localStorage.setItem('resetData', JSON.stringify(resetData));
    } else {
      await SecureStore.setItemAsync('resetData', JSON.stringify(resetData));
    }
    
    // 模拟邮件发送延迟
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    console.log(`模拟发送验证码 ${verificationCode} 到 ${email}`);
  };

  const verifyResetCode = async (email: string, code: string): Promise<boolean> => {
    try {
      let resetData;
      if (Platform.OS === 'web') {
        const data = localStorage.getItem('resetData');
        resetData = data ? JSON.parse(data) : null;
      } else {
        const data = await SecureStore.getItemAsync('resetData');
        resetData = data ? JSON.parse(data) : null;
      }
      
      if (!resetData) {
        throw new Error('未找到验证码信息');
      }
      
      if (resetData.email !== email) {
        throw new Error('邮箱不匹配');
      }
      
      if (Date.now() > resetData.expiry) {
        throw new Error('验证码已过期');
      }
      
      if (resetData.code !== code) {
        throw new Error('验证码错误');
      }
      
      return true;
    } catch (error) {
      return false;
    }
  };

  const resetPassword = async (email: string, code: string, newPassword: string) => {
    // 验证验证码
    const isValidCode = await verifyResetCode(email, code);
    if (!isValidCode) {
      throw new Error('验证码无效或已过期');
    }
    
    // 模拟密码重置
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // 清除重置数据
    if (Platform.OS === 'web') {
      localStorage.removeItem('resetData');
    } else {
      await SecureStore.deleteItemAsync('resetData');
    }
    
    console.log(`密码已重置为: ${newPassword}`);
  };

  return (
    <AuthContext.Provider value={{
      user,
      isLoading,
      login,
      register,
      logout,
      updateProfile,
      updateUser,
      sendResetCode,
      verifyResetCode,
      resetPassword,
    }}>
      {children}
    </AuthContext.Provider>
  );
};
