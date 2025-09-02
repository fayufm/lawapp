import { Alert, Platform } from 'react-native';
import Constants from 'expo-constants';

// 检查是否在Expo Go中运行
const isExpoGo = Constants.appOwnership === 'expo';

// 通知兼容性包装器
export class NotificationCompat {
  static async requestPermissions(): Promise<{ status: string }> {
    if (isExpoGo) {
      // 在Expo Go中，模拟权限请求
      Alert.alert(
        '通知功能',
        '在Expo Go中，推送通知功能受限。请使用开发构建版本获得完整功能。',
        [{ text: '了解', style: 'default' }]
      );
      return { status: 'granted' };
    }

    try {
      const NotificationsModule = await import('expo-notifications');
      const { status } = await NotificationsModule.requestPermissionsAsync();
      return { status };
    } catch (error) {
      console.warn('通知权限请求失败:', error);
      return { status: 'denied' };
    }
  }

  static async getPermissions(): Promise<{ status: string }> {
    if (isExpoGo) {
      return { status: 'granted' };
    }

    try {
      const NotificationsModule = await import('expo-notifications');
      const { status } = await NotificationsModule.getPermissionsAsync();
      return { status };
    } catch (error) {
      console.warn('获取通知权限失败:', error);
      return { status: 'denied' };
    }
  }

  static async scheduleNotification(content: {
    title: string;
    body: string;
    data?: any;
  }): Promise<string | null> {
    if (isExpoGo) {
      // 在Expo Go中，显示本地提示而不是推送通知
      Alert.alert(content.title, content.body);
      return 'expo-go-mock';
    }

    try {
      const NotificationsModule = await import('expo-notifications');
      const id = await NotificationsModule.scheduleNotificationAsync({
        content,
        trigger: null, // 立即触发
      });
      return id;
    } catch (error) {
      console.warn('发送通知失败:', error);
      return null;
    }
  }

  static async cancelNotification(id: string): Promise<void> {
    if (isExpoGo || id === 'expo-go-mock') {
      return;
    }

    try {
      const NotificationsModule = await import('expo-notifications');
      await NotificationsModule.cancelScheduledNotificationAsync(id);
    } catch (error) {
      console.warn('取消通知失败:', error);
    }
  }

  static setNotificationHandler(handler: any): void {
    if (isExpoGo) {
      console.log('通知处理器在Expo Go中不可用');
      return;
    }

    try {
      import('expo-notifications').then((NotificationsModule) => {
        NotificationsModule.setNotificationHandler(handler);
      });
    } catch (error) {
      console.warn('设置通知处理器失败:', error);
    }
  }

  static addNotificationReceivedListener(listener: (notification: any) => void): { remove: () => void } {
    if (isExpoGo) {
      return { remove: () => {} };
    }

    try {
      import('expo-notifications').then((NotificationsModule) => {
        return NotificationsModule.addNotificationReceivedListener(listener);
      });
    } catch (error) {
      console.warn('添加通知监听器失败:', error);
    }

    return { remove: () => {} };
  }

  static addNotificationResponseReceivedListener(listener: (response: any) => void): { remove: () => void } {
    if (isExpoGo) {
      return { remove: () => {} };
    }

    try {
      import('expo-notifications').then((NotificationsModule) => {
        return NotificationsModule.addNotificationResponseReceivedListener(listener);
      });
    } catch (error) {
      console.warn('添加通知响应监听器失败:', error);
    }

    return { remove: () => {} };
  }
}

// 导出便捷方法
export const requestNotificationPermissions = NotificationCompat.requestPermissions;
export const getNotificationPermissions = NotificationCompat.getPermissions;
export const scheduleNotification = NotificationCompat.scheduleNotification;
export const cancelNotification = NotificationCompat.cancelNotification;
