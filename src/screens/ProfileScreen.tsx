import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Image,
  ImageBackground,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { TabNavigationProps } from '../types';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS } from '../constants';
import { DataPersistence } from '../utils/storageUtils';

export default function ProfileScreen({ navigation }: TabNavigationProps<'Profile'>) {
  const { user, logout } = useAuth();
  const [userAvatar, setUserAvatar] = useState<string>('');
  const [profileBackground, setProfileBackground] = useState<string>('');

  useEffect(() => {
    loadUserAvatar();
  }, []);

  useEffect(() => {
    // 监听导航焦点事件，当页面获得焦点时重新加载头像
    const unsubscribe = navigation.addListener('focus', () => {
      loadUserAvatar();
    });

    return unsubscribe;
  }, [navigation]);

  const loadUserAvatar = async () => {
    try {
      const dataPersistence = DataPersistence.getInstance();
      const userData = await dataPersistence.getUserData();
      if (userData?.avatar) {
        setUserAvatar(userData.avatar);
      }
      if (userData?.profileBackground) {
        setProfileBackground(userData.profileBackground);
      }
    } catch (error) {
      console.error('Load user avatar error:', error);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      '确认退出',
      '您确定要退出登录吗？',
      [
        { text: '取消', style: 'cancel' },
        { text: '确定', onPress: logout },
      ]
    );
  };

  const handlePersonalInfo = () => {
    navigation.navigate('PersonalInfo');
  };

  const handleSettings = () => {
    navigation.navigate('Settings');
  };

  const handleHelp = () => {
    navigation.navigate('HelpCenter');
  };

  const handleAbout = () => {
    navigation.navigate('About');
  };

  const handleNotifications = () => {
    navigation.navigate('NotificationManagement');
  };

  const handleAnalytics = () => {
    navigation.navigate('LawyerAnalytics');
  };

  const handleAdvancedSearch = () => {
    navigation.navigate('AdvancedSearch');
  };

  const handleCaseTracking = () => {
    navigation.navigate('CaseTracking');
  };

  const menuItems = [
    { icon: 'person-outline', title: '个人信息', onPress: handlePersonalInfo },
    { icon: 'notifications-outline', title: '通知管理', onPress: handleNotifications },
    { icon: 'settings-outline', title: '设置', onPress: handleSettings },
    { icon: 'help-circle-outline', title: '帮助中心', onPress: handleHelp },
    { icon: 'information-circle-outline', title: '关于我们', onPress: handleAbout },
  ];

  const handleMyCases = () => {
    navigation.navigate('MyCases');
  };

  const handleClientReviews = () => {
    navigation.navigate('ClientReviews');
  };

  const handleMyConsultations = () => {
    navigation.navigate('Chat');
  };

  const handleFavoriteLawyers = () => {
    navigation.navigate('FavoriteLawyers');
  };

  if (user?.userType === 'lawyer') {
    menuItems.unshift(
      { icon: 'briefcase-outline', title: '我的案件', onPress: handleMyCases },
      { icon: 'star-outline', title: '客户评价', onPress: handleClientReviews },
      { icon: 'analytics-outline', title: '数据分析', onPress: handleAnalytics }
    );
  } else {
    menuItems.unshift(
      { icon: 'time-outline', title: '我的咨询', onPress: handleMyConsultations },
      { icon: 'bookmark-outline', title: '收藏的律师', onPress: handleFavoriteLawyers },
      { icon: 'folder-outline', title: '案件跟踪', onPress: handleCaseTracking },
      { icon: 'search-outline', title: '高级搜索', onPress: handleAdvancedSearch }
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* 用户信息卡片 */}
      <View style={[
        styles.profileCard,
        profileBackground && { backgroundColor: 'transparent' }
      ]}>
        {profileBackground && (
          <Image 
            source={{ uri: profileBackground }} 
            style={styles.backgroundImage}
            resizeMode="cover"
          />
        )}
        <View style={[
          styles.header,
          profileBackground && styles.headerWithBackground
        ]}>
          <View style={styles.avatar}>
            {userAvatar ? (
              <Image source={{ uri: userAvatar }} style={styles.avatarImage} />
            ) : (
              <Ionicons name="person" size={40} color={COLORS.text.secondary} />
            )}
          </View>
          <Text style={styles.name}>{user?.name}</Text>
          <View style={styles.userTypeBadge}>
            <Text style={styles.userType}>
              {user?.userType === 'lawyer' ? '执业律师' : '用户'}
            </Text>
          </View>
          <Text style={styles.email}>{user?.email}</Text>
        </View>
      </View>

      {/* 菜单项 */}
      <View style={styles.menuCard}>
        {menuItems.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.menuItem,
              index === menuItems.length - 1 && styles.lastMenuItem
            ]}
            onPress={item.onPress}
          >
            <View style={styles.menuItemLeft}>
              <View style={styles.iconContainer}>
                <Ionicons name={item.icon as any} size={22} color={COLORS.primary} />
              </View>
              <Text style={styles.menuItemText}>{item.title}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.text.disabled} />
          </TouchableOpacity>
        ))}
      </View>

      {/* 退出登录按钮 */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={20} color={COLORS.error} style={styles.logoutIcon} />
        <Text style={styles.logoutText}>退出登录</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background.primary,
  },
  profileCard: {
    backgroundColor: COLORS.background.card,
    marginTop: SPACING.lg,
    marginBottom: SPACING.md,
    marginHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border.light,
    padding: SPACING.lg,
  },
  header: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: COLORS.background.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.lg,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: COLORS.border.light,
  },
  avatarImage: {
    width: 90,
    height: 90,
    borderRadius: 45,
  },
  name: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: 'bold',
    color: COLORS.text.primary,
    marginBottom: SPACING.sm,
  },
  userTypeBadge: {
    backgroundColor: COLORS.primary + '15',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.full,
    marginBottom: SPACING.sm,
  },
  userType: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.primary,
    fontWeight: '600',
  },
  email: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text.secondary,
  },
  menuCard: {
    backgroundColor: COLORS.background.card,
    marginBottom: SPACING.md,
    marginHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border.light,
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border.light,
  },
  lastMenuItem: {
    borderBottomWidth: 0,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primary + '10',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  menuItemText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text.primary,
    fontWeight: '500',
  },
  logoutButton: {
    flexDirection: 'row',
    backgroundColor: COLORS.background.card,
    marginTop: SPACING.md,
    marginBottom: SPACING.xl,
    marginHorizontal: SPACING.md,
    paddingVertical: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border.light,
  },
  logoutIcon: {
    marginRight: SPACING.sm,
  },
  logoutText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.error,
    fontWeight: '600',
  },
  saveButton: {
    marginTop: SPACING.md,
  },
  backgroundImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: BORDER_RADIUS.lg,
  },
  headerWithBackground: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: BORDER_RADIUS.md,
    margin: SPACING.md,
  },
});
