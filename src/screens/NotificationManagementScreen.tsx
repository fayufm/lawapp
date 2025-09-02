import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { NotificationCompat } from '../utils/notificationCompat';
import { Ionicons } from '@expo/vector-icons';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { COLORS, FONT_SIZES, SPACING } from '../constants';
import { NavigationProps } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { DataPersistence } from '../utils/storageUtils';

// 配置通知处理器
NotificationCompat.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

interface NotificationSettings {
  pushEnabled: boolean;
  consultationReminders: boolean;
  messageNotifications: boolean;
  caseUpdates: boolean;
  promotionalMessages: boolean;
  quietHours: {
    enabled: boolean;
    startTime: string;
    endTime: string;
  };
}

interface NotificationHistory {
  id: string;
  title: string;
  body: string;
  timestamp: Date;
  type: 'consultation' | 'message' | 'case' | 'system';
  read: boolean;
}

export default function NotificationManagementScreen({ navigation }: NavigationProps<'NotificationManagement'>) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<NotificationSettings>({
    pushEnabled: true,
    consultationReminders: true,
    messageNotifications: true,
    caseUpdates: true,
    promotionalMessages: false,
    quietHours: {
      enabled: false,
      startTime: '22:00',
      endTime: '08:00',
    },
  });
  const [notifications, setNotifications] = useState<NotificationHistory[]>([]);
  const [permissionStatus, setPermissionStatus] = useState<string>('unknown');

  useEffect(() => {
    loadSettings();
    loadNotificationHistory();
    checkPermissions();
  }, []);

  const checkPermissions = async () => {
    const { status } = await NotificationCompat.getPermissions();
    setPermissionStatus(status);
  };

  const requestPermissions = async () => {
    const { status } = await NotificationCompat.requestPermissions();
    setPermissionStatus(status);
    
    if (status === 'granted') {
      showToast('通知权限已开启', 'success');
    } else {
      showToast('需要通知权限才能接收推送消息', 'error');
    }
  };

  const loadSettings = async () => {
    try {
      const dataPersistence = DataPersistence.getInstance();
      const savedSettings = await dataPersistence.getNotificationSettings();
      if (savedSettings) {
        setSettings(savedSettings);
      }
    } catch (error) {
      console.error('Load notification settings error:', error);
    }
  };

  const loadNotificationHistory = async () => {
    try {
      setLoading(true);
      
      // 模拟加载通知历史
      const mockNotifications: NotificationHistory[] = [
        {
          id: '1',
          title: '咨询提醒',
          body: '您与张律师的咨询将在30分钟后开始',
          timestamp: new Date(Date.now() - 30 * 60 * 1000),
          type: 'consultation',
          read: false,
        },
        {
          id: '2',
          title: '新消息',
          body: '李律师回复了您的咨询',
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
          type: 'message',
          read: true,
        },
        {
          id: '3',
          title: '案件更新',
          body: '您的案件状态已更新为"进行中"',
          timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
          type: 'case',
          read: true,
        },
        {
          id: '4',
          title: '系统通知',
          body: '应用已更新到最新版本',
          timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
          type: 'system',
          read: true,
        },
      ];
      
      setNotifications(mockNotifications);
    } catch (error) {
      console.error('Load notification history error:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async (newSettings: NotificationSettings) => {
    try {
      const dataPersistence = DataPersistence.getInstance();
      await dataPersistence.saveNotificationSettings(newSettings);
      setSettings(newSettings);
      showToast('通知设置已保存', 'success');
    } catch (error) {
      showToast('保存设置失败', 'error');
      console.error('Save notification settings error:', error);
    }
  };

  const updateSetting = (key: keyof NotificationSettings, value: any) => {
    const newSettings = { ...settings, [key]: value };
    saveSettings(newSettings);
  };

  const updateQuietHoursSetting = (key: string, value: any) => {
    const newSettings = {
      ...settings,
      quietHours: {
        ...settings.quietHours,
        [key]: value,
      },
    };
    saveSettings(newSettings);
  };

  const sendTestNotification = async () => {
    if (permissionStatus !== 'granted') {
      Alert.alert('权限不足', '请先开启通知权限');
      return;
    }

    try {
      await NotificationCompat.scheduleNotification({
        title: '测试通知',
        body: '这是一条测试通知消息',
        data: { sound: true },
      });
      showToast('测试通知已发送', 'success');
    } catch (error) {
      showToast('发送测试通知失败', 'error');
      console.error('Send test notification error:', error);
    }
  };

  const clearAllNotifications = () => {
    Alert.alert(
      '清除通知',
      '确定要清除所有通知历史吗？',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '确定',
          style: 'destructive',
          onPress: () => {
            setNotifications([]);
            showToast('通知历史已清除', 'success');
          },
        },
      ]
    );
  };

  const markAsRead = (notificationId: string) => {
    setNotifications(prev =>
      prev.map(notification =>
        notification.id === notificationId
          ? { ...notification, read: true }
          : notification
      )
    );
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'consultation':
        return 'calendar';
      case 'message':
        return 'chatbubble';
      case 'case':
        return 'document-text';
      case 'system':
        return 'settings';
      default:
        return 'notifications';
    }
  };

  const formatTimestamp = (timestamp: Date) => {
    const now = new Date();
    const diff = now.getTime() - timestamp.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (minutes < 60) {
      return `${minutes}分钟前`;
    } else if (hours < 24) {
      return `${hours}小时前`;
    } else {
      return `${days}天前`;
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <LoadingSpinner text="加载通知设置中..." />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>通知管理</Text>
      </View>

      {/* 权限状态 */}
      <View style={styles.section}>
        <View style={styles.permissionStatus}>
          <View style={styles.permissionInfo}>
            <View style={styles.statusIcon}>
              <Ionicons 
                name={permissionStatus === 'granted' ? 'checkmark-circle' : 'alert-circle'} 
                size={20} 
                color={permissionStatus === 'granted' ? COLORS.success : COLORS.warning} 
              />
            </View>
            <View style={styles.permissionText}>
              <Text style={styles.permissionTitle}>
                通知权限: {permissionStatus === 'granted' ? '已开启' : '未开启'}
              </Text>
              <Text style={styles.permissionSubtitle}>
                {permissionStatus === 'granted' 
                  ? '您可以接收推送通知' 
                  : '开启后可接收重要通知'}
              </Text>
            </View>
          </View>
          {permissionStatus !== 'granted' && (
            <Button
              title="开启权限"
              onPress={requestPermissions}
              style={styles.permissionButton}
            />
          )}
        </View>
      </View>

      {/* 通知设置 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>通知设置</Text>
        
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingTitle}>推送通知</Text>
            <Text style={styles.settingSubtitle}>接收应用推送消息</Text>
          </View>
          <Switch
            value={settings.pushEnabled}
            onValueChange={(value) => updateSetting('pushEnabled', value)}
            trackColor={{ false: COLORS.lightGray, true: COLORS.primary }}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingTitle}>咨询提醒</Text>
            <Text style={styles.settingSubtitle}>咨询开始前提醒</Text>
          </View>
          <Switch
            value={settings.consultationReminders}
            onValueChange={(value) => updateSetting('consultationReminders', value)}
            trackColor={{ false: COLORS.lightGray, true: COLORS.primary }}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingTitle}>消息通知</Text>
            <Text style={styles.settingSubtitle}>新消息到达时通知</Text>
          </View>
          <Switch
            value={settings.messageNotifications}
            onValueChange={(value) => updateSetting('messageNotifications', value)}
            trackColor={{ false: COLORS.lightGray, true: COLORS.primary }}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingTitle}>案件更新</Text>
            <Text style={styles.settingSubtitle}>案件状态变更通知</Text>
          </View>
          <Switch
            value={settings.caseUpdates}
            onValueChange={(value) => updateSetting('caseUpdates', value)}
            trackColor={{ false: COLORS.lightGray, true: COLORS.primary }}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingTitle}>推广消息</Text>
            <Text style={styles.settingSubtitle}>接收优惠和活动信息</Text>
          </View>
          <Switch
            value={settings.promotionalMessages}
            onValueChange={(value) => updateSetting('promotionalMessages', value)}
            trackColor={{ false: COLORS.lightGray, true: COLORS.primary }}
          />
        </View>
      </View>

      {/* 免打扰时间 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>免打扰时间</Text>
        
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingTitle}>启用免打扰</Text>
            <Text style={styles.settingSubtitle}>在指定时间段内静音通知</Text>
          </View>
          <Switch
            value={settings.quietHours.enabled}
            onValueChange={(value) => updateQuietHoursSetting('enabled', value)}
            trackColor={{ false: COLORS.lightGray, true: COLORS.primary }}
          />
        </View>

        {settings.quietHours.enabled && (
          <View style={styles.timeSettings}>
            <View style={styles.timeItem}>
              <Text style={styles.timeLabel}>开始时间</Text>
              <Text style={styles.timeValue}>{settings.quietHours.startTime}</Text>
            </View>
            <View style={styles.timeItem}>
              <Text style={styles.timeLabel}>结束时间</Text>
              <Text style={styles.timeValue}>{settings.quietHours.endTime}</Text>
            </View>
          </View>
        )}
      </View>

      {/* 测试通知 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>测试功能</Text>
        <Button
          title="发送测试通知"
          onPress={sendTestNotification}
          style={styles.testButton}
        />
      </View>

      {/* 通知历史 */}
      <View style={styles.section}>
        <View style={styles.historyHeader}>
          <Text style={styles.sectionTitle}>通知历史</Text>
          <TouchableOpacity onPress={clearAllNotifications}>
            <Text style={styles.clearButton}>清除全部</Text>
          </TouchableOpacity>
        </View>

        {notifications.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="notifications-off" size={48} color={COLORS.lightGray} />
            <Text style={styles.emptyText}>暂无通知记录</Text>
          </View>
        ) : (
          notifications.map((notification) => (
            <TouchableOpacity
              key={notification.id}
              style={[
                styles.notificationItem,
                !notification.read && styles.unreadNotification
              ]}
              onPress={() => markAsRead(notification.id)}
            >
              <View style={styles.notificationIcon}>
                <Ionicons 
                  name={getNotificationIcon(notification.type)} 
                  size={20} 
                  color={COLORS.primary} 
                />
              </View>
              <View style={styles.notificationContent}>
                <Text style={styles.notificationTitle}>{notification.title}</Text>
                <Text style={styles.notificationBody}>{notification.body}</Text>
                <Text style={styles.notificationTime}>
                  {formatTimestamp(notification.timestamp)}
                </Text>
              </View>
              {!notification.read && (
                <View style={styles.unreadDot} />
              )}
            </TouchableOpacity>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background.primary,
    paddingHorizontal: SPACING.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 50,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.lg,
    backgroundColor: COLORS.background.primary,
  },
  backButton: {
    marginRight: SPACING.md,
  },
  headerTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.text.primary,
  },
  section: {
    backgroundColor: COLORS.background.card,
    borderRadius: 12,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text.primary,
    marginBottom: SPACING.lg,
  },
  statusIcon: {
    marginRight: SPACING.md,
  },
  permissionStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  permissionInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  permissionText: {
    marginLeft: SPACING.md,
    flex: 1,
  },
  permissionTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '500',
    color: COLORS.text.primary,
  },
  permissionSubtitle: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    marginTop: 2,
  },
  permissionButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.lg,
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.border.light,
  },
  settingInfo: {
    flex: 1,
  },
  settingTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '500',
    color: COLORS.text.primary,
  },
  settingSubtitle: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    marginTop: 2,
  },
  timeSettings: {
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 0.5,
    borderTopColor: COLORS.border.light,
  },
  timeItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
  },
  timeLabel: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text.primary,
  },
  timeValue: {
    fontSize: FONT_SIZES.md,
    color: COLORS.primary,
    fontWeight: '600',
  },
  testButton: {
    marginTop: SPACING.sm,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  clearButton: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.error,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  emptyText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text.secondary,
    marginTop: SPACING.md,
  },
  notificationItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: SPACING.lg,
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.border.light,
  },
  unreadNotification: {
    backgroundColor: COLORS.backgroundCard,
  },
  notificationIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.background.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  notificationContent: {
    flex: 1,
  },
  notificationTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '500',
    color: COLORS.text.primary,
  },
  notificationBody: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    marginTop: 2,
  },
  notificationTime: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textDisabled,
    marginTop: SPACING.xs,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
    marginTop: SPACING.xs,
  },
});
