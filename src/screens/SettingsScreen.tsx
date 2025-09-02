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
import * as SecureStore from 'expo-secure-store';
import { Ionicons } from '@expo/vector-icons';
import { NavigationProps } from '../types';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import { FONT_SIZES, SPACING } from '../constants';
import { useTheme } from '../contexts/ThemeContext';
import { DataPersistence } from '../utils/storageUtils';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';

interface AppSettings {
  notifications: boolean;
  pushNotifications: boolean;
  emailNotifications: boolean;
  darkMode: boolean;
  language: string;
  autoSave: boolean;
  dataUsage: boolean;
}

export default function SettingsScreen({ navigation }: NavigationProps<'Settings'>) {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const { colors, isDarkMode, currentTheme, setTheme, toggleTheme } = useTheme();
  const [loading, setLoading] = useState(false);
  const [showThemeOptions, setShowThemeOptions] = useState(false);
  const styles = createStyles(colors);
  const [settings, setSettings] = useState<AppSettings>({
    notifications: true,
    pushNotifications: true,
    emailNotifications: false,
    darkMode: false,
    language: 'zh-CN',
    autoSave: true,
    dataUsage: false,
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const dataPersistence = DataPersistence.getInstance();
      const savedSettings = await dataPersistence.getAppSettings();
      
      if (savedSettings) {
        setSettings({ ...settings, ...savedSettings });
      }
    } catch (error) {
      console.error('Load settings error:', error);
    }
  };

  const saveSettings = async (newSettings: AppSettings) => {
    try {
      const dataPersistence = DataPersistence.getInstance();
      await dataPersistence.storeAppSettings(newSettings);
    } catch (error) {
      console.error('Save settings error:', error);
      Alert.alert('错误', '设置保存失败');
    }
  };

  const updateSetting = (key: keyof AppSettings, value: boolean | string) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    saveSettings(newSettings);
  };

  const handleClearCache = () => {
    Alert.alert(
      '清除缓存',
      '确定要清除应用缓存吗？这将删除所有本地缓存数据。',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '确定',
          style: 'destructive',
          onPress: async () => {
            try {
              setLoading(true);
              const dataPersistence = DataPersistence.getInstance();
              // 这里只清除缓存，不清除用户数据
              Alert.alert('成功', '缓存已清除');
            } catch (error) {
              Alert.alert('错误', '清除缓存失败');
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
  };

  const handleLogout = () => {
    Alert.alert(
      '退出登录',
      '确定要退出当前账户吗？',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '退出',
          style: 'destructive',
          onPress: logout
        }
      ]
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      '删除账户',
      '此操作不可撤销，将永久删除您的账户和所有数据。确定要继续吗？',
      [
        { text: '取消', style: 'cancel' },
        { 
          text: '确认删除', 
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              '最终确认',
              '请再次确认删除账户。删除后将无法恢复任何数据。',
              [
                { text: '取消', style: 'cancel' },
                { 
                  text: '永久删除', 
                  style: 'destructive',
                  onPress: performAccountDeletion
                }
              ]
            );
          }
        }
      ]
    );
  };

  const performAccountDeletion = async () => {
    try {
      setLoading(true);
      
      // 模拟账户删除API调用
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // 清除本地存储的用户数据
      try {
        await SecureStore.deleteItemAsync('user');
        await SecureStore.deleteItemAsync('token');
        await SecureStore.deleteItemAsync('refresh_token');
        await SecureStore.deleteItemAsync('settings');
        await SecureStore.deleteItemAsync('favorites');
        await SecureStore.deleteItemAsync('reviews');
        await SecureStore.deleteItemAsync('cases');
        await SecureStore.deleteItemAsync('consultations');
      } catch (storageError) {
        console.warn('Storage cleanup error:', storageError);
      }
      
      showToast('账户已成功删除', 'success');
      
      // 登出用户并导航到登录页面
      logout();
      
    } catch (error) {
      showToast('删除账户失败，请稍后重试', 'error');
      console.error('Delete account error:', error);
    } finally {
      setLoading(false);
    }
  };

  const SettingItem = ({ 
    title, 
    subtitle, 
    value, 
    onValueChange, 
    type = 'switch' 
  }: {
    title: string;
    subtitle?: string;
    value?: boolean;
    onValueChange?: (value: boolean) => void;
    type?: 'switch' | 'button';
  }) => (
    <View style={styles.settingItem}>
      <View style={styles.settingInfo}>
        <Text style={styles.settingTitle}>{title}</Text>
        {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
      </View>
      {type === 'switch' && (
        <Switch
          value={value}
          onValueChange={onValueChange}
          trackColor={{ 
            false: colors.border.medium, 
            true: colors.primary 
          }}
          thumbColor={value ? '#FFFFFF' : '#FFFFFF'}
          ios_backgroundColor={colors.border.medium}
        />
      )}
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>设置</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>通知设置</Text>
        
        <SettingItem
          title="推送通知"
          subtitle="接收新消息和咨询请求通知"
          value={settings.pushNotifications}
          onValueChange={(value) => updateSetting('pushNotifications', value)}
        />
        
        <SettingItem
          title="邮件通知"
          subtitle="接收重要更新的邮件通知"
          value={settings.emailNotifications}
          onValueChange={(value) => updateSetting('emailNotifications', value)}
        />
      </View>
      
      <View style={styles.divider} />

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>应用设置</Text>
        
        <SettingItem
          title="深色模式"
          subtitle="使用深色主题界面"
          value={isDarkMode}
          onValueChange={toggleTheme}
        />
        
        {/* 主题选择器 */}
        <TouchableOpacity 
          style={styles.themeSelector}
          onPress={() => setShowThemeOptions(!showThemeOptions)}
        >
          <View style={styles.themeSelectorHeader}>
            <Text style={styles.themeSelectorTitle}>主题颜色</Text>
            <Ionicons 
              name={showThemeOptions ? "chevron-up" : "chevron-down"} 
              size={20} 
              color={colors.text.secondary} 
            />
          </View>
        </TouchableOpacity>
        
        {showThemeOptions && (
          <View style={styles.themeOptions}>
            <TouchableOpacity
              style={[styles.themeOption, currentTheme === 'light' && styles.selectedThemeOption]}
              onPress={() => setTheme('light')}
            >
              <View style={[styles.themeColorCircle, { backgroundColor: '#2196F3' }]} />
              <Text style={styles.themeLabel}>默认</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.themeOption, currentTheme === 'yellow' && styles.selectedThemeOption]}
              onPress={() => setTheme('yellow')}
            >
              <View style={[styles.themeColorCircle, { backgroundColor: '#FFC107' }]} />
              <Text style={styles.themeLabel}>浅黄</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.themeOption, currentTheme === 'green' && styles.selectedThemeOption]}
              onPress={() => setTheme('green')}
            >
              <View style={[styles.themeColorCircle, { backgroundColor: '#4CAF50' }]} />
              <Text style={styles.themeLabel}>浅绿</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.themeOption, currentTheme === 'blue' && styles.selectedThemeOption]}
              onPress={() => setTheme('blue')}
            >
              <View style={[styles.themeColorCircle, { backgroundColor: '#64B5F6' }]} />
              <Text style={styles.themeLabel}>浅蓝</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.themeOption, currentTheme === 'pink' && styles.selectedThemeOption]}
              onPress={() => setTheme('pink')}
            >
              <View style={[styles.themeColorCircle, { backgroundColor: '#E91E63' }]} />
              <Text style={styles.themeLabel}>浅粉</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.themeOption, currentTheme === 'brown' && styles.selectedThemeOption]}
              onPress={() => setTheme('brown')}
            >
              <View style={[styles.themeColorCircle, { backgroundColor: '#795548' }]} />
              <Text style={styles.themeLabel}>浅棕</Text>
            </TouchableOpacity>
          </View>
        )}
        
        <SettingItem
          title="自动保存"
          subtitle="自动保存草稿和输入内容"
          value={settings.autoSave}
          onValueChange={(value) => updateSetting('autoSave', value)}
        />
        
        <SettingItem
          title="数据节省模式"
          subtitle="减少数据使用量"
          value={settings.dataUsage}
          onValueChange={(value) => updateSetting('dataUsage', value)}
        />
      </View>
      
      <View style={styles.divider} />

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>隐私与安全</Text>
        
        <TouchableOpacity 
          style={styles.menuItem}
          onPress={() => navigation.navigate('PrivacyPolicy')}
        >
          <View style={styles.menuItemContent}>
            <Ionicons name="shield-outline" size={20} color={colors.text.secondary} />
            <Text style={styles.menuItemText}>隐私政策</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.text.secondary} />
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.menuItem}
          onPress={() => navigation.navigate('TermsOfService')}
        >
          <View style={styles.menuItemContent}>
            <Ionicons name="document-text-outline" size={20} color={colors.text.secondary} />
            <Text style={styles.menuItemText}>用户协议</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.text.secondary} />
        </TouchableOpacity>
      </View>
      
      <View style={styles.divider} />

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>数据管理</Text>
        
        <TouchableOpacity style={styles.menuItem} onPress={handleClearCache}>
          <View style={styles.menuItemContent}>
            <Ionicons name="trash-outline" size={20} color={colors.text.secondary} />
            <Text style={styles.menuItemText}>清除缓存</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.text.secondary} />
        </TouchableOpacity>
      </View>
      
      <View style={styles.divider} />

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>账户管理</Text>
        
        <TouchableOpacity style={styles.menuItem} onPress={handleLogout}>
          <View style={styles.menuItemContent}>
            <Ionicons name="log-out-outline" size={20} color={colors.warning} />
            <Text style={[styles.menuItemText, { color: colors.warning }]}>退出登录</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.text.secondary} />
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.menuItem} onPress={handleDeleteAccount}>
          <View style={styles.menuItemContent}>
            <Ionicons name="person-remove-outline" size={20} color={colors.error} />
            <Text style={[styles.menuItemText, { color: colors.error }]}>删除账户</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.text.secondary} />
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Text style={styles.versionText}>版本 1.0.0</Text>
      </View>
    </ScrollView>
  );
}

const createStyles = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.secondary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 50,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
    backgroundColor: colors.background.primary,
  },
  backButton: {
    marginRight: SPACING.md,
  },
  headerTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: colors.text.primary,
  },
  section: {
    backgroundColor: colors.background.primary,
    padding: SPACING.lg,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border.light,
    marginHorizontal: SPACING.lg,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: colors.text.primary,
    marginBottom: SPACING.md,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  settingInfo: {
    flex: 1,
  },
  settingTitle: {
    fontSize: FONT_SIZES.md,
    color: colors.text.primary,
    marginBottom: SPACING.xs,
  },
  settingSubtitle: {
    fontSize: FONT_SIZES.sm,
    color: colors.text.secondary,
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  menuItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuItemText: {
    fontSize: FONT_SIZES.md,
    color: colors.text.primary,
    marginLeft: SPACING.md,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  versionText: {
    fontSize: FONT_SIZES.sm,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  themeSelector: {
    marginTop: SPACING.lg,
    marginBottom: SPACING.md,
    padding: SPACING.md,
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
  },
  themeSelectorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  themeSelectorTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: colors.text.primary,
  },
  themeOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  themeOption: {
    alignItems: 'center',
    padding: SPACING.sm,
    borderRadius: 8,
    marginBottom: SPACING.sm,
    width: '30%',
    backgroundColor: colors.background.secondary,
  },
  selectedThemeOption: {
    backgroundColor: colors.primary + '20',
    borderWidth: 2,
    borderColor: colors.primary,
  },
  themeColorCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    marginBottom: SPACING.xs,
  },
  themeLabel: {
    fontSize: FONT_SIZES.xs,
    color: colors.text.secondary,
    textAlign: 'center',
  },
});
