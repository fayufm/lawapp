import { Alert, Linking, Platform } from 'react-native';
import * as Location from 'expo-location';
import { NotificationCompat } from './notificationCompat';

// 权限管理工具类
export class PermissionManager {
  private static instance: PermissionManager;

  private constructor() {}

  static getInstance(): PermissionManager {
    if (!PermissionManager.instance) {
      PermissionManager.instance = new PermissionManager();
    }
    return PermissionManager.instance;
  }

  // 请求位置权限
  async requestLocationPermission(): Promise<boolean> {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          '位置权限',
          '需要位置权限来查找附近的律师',
          [
            { text: '取消', style: 'cancel' },
            { text: '去设置', onPress: () => this.openSettings() }
          ]
        );
        return false;
      }

      return true;
    } catch (error) {
      console.error('Location permission request failed:', error);
      return false;
    }
  }

  // 检查位置权限状态
  async checkLocationPermission(): Promise<boolean> {
    try {
      const { status } = await Location.getForegroundPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('Location permission check failed:', error);
      return false;
    }
  }

  // 获取当前位置
  async getCurrentLocation(): Promise<Location.LocationObject | null> {
    try {
      const hasPermission = await this.checkLocationPermission();
      
      if (!hasPermission) {
        const granted = await this.requestLocationPermission();
        if (!granted) {
          return null;
        }
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      return location;
    } catch (error) {
      console.error('Get current location failed:', error);
      Alert.alert('错误', '获取位置信息失败，请检查GPS设置');
      return null;
    }
  }

  // 打开系统设置
  private openSettings() {
    if (Platform.OS === 'ios') {
      Linking.openURL('app-settings:');
    } else {
      Linking.openSettings();
    }
  }
}

// 用户角色权限控制
export class RolePermissionManager {
  private static instance: RolePermissionManager;

  private constructor() {}

  static getInstance(): RolePermissionManager {
    if (!RolePermissionManager.instance) {
      RolePermissionManager.instance = new RolePermissionManager();
    }
    return RolePermissionManager.instance;
  }

  // 检查用户是否有权限执行特定操作
  canPerformAction(userType: 'lawyer' | 'client', action: string): boolean {
    const permissions = this.getPermissionsByRole(userType);
    return permissions.includes(action);
  }

  // 获取角色对应的权限列表
  private getPermissionsByRole(userType: 'lawyer' | 'client'): string[] {
    switch (userType) {
      case 'lawyer':
        return [
          'view_consultation_requests',
          'accept_consultation',
          'reject_consultation',
          'complete_consultation',
          'manage_profile',
          'view_client_info',
          'send_message',
          'receive_message',
          'update_availability',
          'view_earnings',
          'manage_cases'
        ];
      
      case 'client':
        return [
          'create_consultation',
          'search_lawyers',
          'view_lawyer_profile',
          'send_message',
          'receive_message',
          'rate_lawyer',
          'view_consultation_history',
          'manage_profile',
          'favorite_lawyer'
        ];
      
      default:
        return [];
    }
  }

  // 权限检查装饰器
  requirePermission(action: string) {
    return (target: any, propertyName: string, descriptor: PropertyDescriptor) => {
      const method = descriptor.value;

      descriptor.value = function (this: any, ...args: any[]) {
        const userType = this.user?.userType;
        
        if (!userType) {
          Alert.alert('错误', '用户未登录');
          return;
        }

        const roleManager = RolePermissionManager.getInstance();
        
        if (!roleManager.canPerformAction(userType, action)) {
          Alert.alert('权限不足', '您没有权限执行此操作');
          return;
        }

        return method.apply(this, args);
      };
    };
  }
}

// 数据访问权限控制
export class DataAccessControl {
  private static instance: DataAccessControl;

  private constructor() {}

  static getInstance(): DataAccessControl {
    if (!DataAccessControl.instance) {
      DataAccessControl.instance = new DataAccessControl();
    }
    return DataAccessControl.instance;
  }

  // 检查用户是否可以访问特定数据
  canAccessData(
    userType: 'lawyer' | 'client',
    userId: string,
    dataType: string,
    dataOwnerId?: string
  ): boolean {
    switch (dataType) {
      case 'consultation_request':
        // 律师可以查看所有咨询请求，客户只能查看自己的
        return userType === 'lawyer' || userId === dataOwnerId;
      
      case 'lawyer_profile':
        // 所有用户都可以查看律师档案
        return true;
      
      case 'client_profile':
        // 只有本人和相关律师可以查看客户档案
        return userId === dataOwnerId || userType === 'lawyer';
      
      case 'message':
        // 只有对话参与者可以查看消息
        return userId === dataOwnerId;
      
      case 'earnings':
        // 只有律师本人可以查看收益
        return userType === 'lawyer' && userId === dataOwnerId;
      
      default:
        return false;
    }
  }

  // 过滤敏感数据
  filterSensitiveData(data: any, userType: 'lawyer' | 'client', userId: string): any {
    if (!data) return data;

    const filtered = { ...data };

    // 根据用户角色过滤敏感信息
    if (userType === 'client') {
      // 客户不能看到律师的私人联系方式（除非已建立咨询关系）
      if (filtered.phone && !this.hasActiveConsultation(userId, filtered.id)) {
        filtered.phone = this.maskPhoneNumber(filtered.phone);
      }
    }

    return filtered;
  }

  // 检查是否有活跃的咨询关系
  private hasActiveConsultation(clientId: string, lawyerId: string): boolean {
    // 这里应该查询数据库检查是否有活跃的咨询关系
    // 目前返回 true 作为示例
    return true;
  }

  // 手机号脱敏
  private maskPhoneNumber(phone: string): string {
    if (phone.length < 7) return phone;
    return phone.substring(0, 3) + '****' + phone.substring(phone.length - 4);
  }
}

// 权限检查Hook
export const usePermissions = (userType: 'lawyer' | 'client') => {
  const roleManager = RolePermissionManager.getInstance();

  const hasPermission = (action: string): boolean => {
    return roleManager.canPerformAction(userType, action);
  };

  const checkPermission = (action: string): boolean => {
    const hasAccess = hasPermission(action);
    
    if (!hasAccess) {
      Alert.alert('权限不足', '您没有权限执行此操作');
    }
    
    return hasAccess;
  };

  return {
    hasPermission,
    checkPermission
  };
};
