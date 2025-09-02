import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { LawyerProfile, ConsultationRequest, TabNavigationProps } from '../types';
import { LawyerCard } from '../components/lawyer';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import { COLORS, FONT_SIZES, SPACING } from '../constants';
import { lawyerService, consultationService } from '../services/api';

export default function HomeScreen({ navigation }: TabNavigationProps<'Home'>) {
  const { user } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [lawyers, setLawyers] = useState<LawyerProfile[]>([]);
  const [requests, setRequests] = useState<ConsultationRequest[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      if (user?.userType === 'lawyer') {
        const consultations = await consultationService.getConsultations();
        setRequests(consultations);
      } else {
        const lawyerList = await lawyerService.getLawyers();
        setLawyers(lawyerList);
      }
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleLawyerPress = (lawyer: LawyerProfile) => {
    navigation.navigate('LawyerDetail', {
      lawyerId: lawyer.id,
      lawyerName: lawyer.name,
      lawyerSpecialties: lawyer.specialties,
      lawyerRating: lawyer.rating,
      lawyerExperience: lawyer.experience,
      lawyerLocation: typeof lawyer.location === 'string' ? lawyer.location : `${lawyer.location.city} ${lawyer.location.district}`,
      lawyerBio: lawyer.bio,
      lawyerVerified: lawyer.verified
    });
  };

  const handleNearbyLawyers = async () => {
    try {
      // 动态导入位置权限管理器
      const { PermissionManager } = await import('../utils/permissionUtils');
      const permissionManager = PermissionManager.getInstance();
      
      // 请求位置权限
      const hasPermission = await permissionManager.requestLocationPermission();
      
      if (hasPermission) {
        // 获取当前位置
        const location = await permissionManager.getCurrentLocation();
        
        if (location) {
          // 导航到搜索页面，并传递位置信息用于筛选附近律师
          navigation.navigate('Search', {
            nearbySearch: true,
            userLocation: {
              latitude: location.coords.latitude,
              longitude: location.coords.longitude
            }
          });
        } else {
          Alert.alert('提示', '无法获取位置信息，将显示所有律师');
          navigation.navigate('Search');
        }
      }
    } catch (error) {
      console.error('Nearby lawyers error:', error);
      Alert.alert('错误', '获取位置失败，请检查权限设置');
    }
  };

  const getUrgencyStyle = (urgency: 'low' | 'normal' | 'urgent') => {
    switch (urgency) {
      case 'urgent':
        return { backgroundColor: '#ff4444' };
      case 'normal':
        return { backgroundColor: '#ffaa00' };
      case 'low':
        return { backgroundColor: '#44aa44' };
      default:
        return { backgroundColor: '#cccccc' };
    }
  };

  const renderRequestCard = ({ item }: { item: ConsultationRequest }) => (
    <Card style={styles.requestCard}>
      <View style={styles.requestHeader}>
        <Text style={styles.requestTitle}>{item.title}</Text>
        <View style={[styles.urgencyBadge, getUrgencyStyle(item.urgency)]}>
          <Text style={styles.urgencyText}>
            {item.urgency === 'urgent' ? '紧急' : item.urgency === 'normal' ? '普通' : '不急'}
          </Text>
        </View>
      </View>
      
      <Text style={styles.requestDescription} numberOfLines={2}>
        {item.description}
      </Text>
      
      <View style={styles.requestFooter}>
        <Text style={styles.requestBudget}>
          预算: ¥{item.budget.min}-{item.budget.max}
        </Text>
        {item.location && (
          <Text style={styles.requestLocation}>{item.location}</Text>
        )}
      </View>
    </Card>
  );

  if (user?.userType === 'lawyer') {
    return (
      <ScrollView
        style={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View style={styles.header}>
          <Text style={styles.title}>接单中心</Text>
          <Text style={styles.subtitle}>为您推荐合适的咨询请求</Text>
        </View>

        <FlatList
          data={requests}
          renderItem={renderRequestCard}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          scrollEnabled={false}
        />
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.header}>
        <Text style={styles.title}>接单中心</Text>
        <Text style={styles.subtitle}>发现新的委托机会，拓展业务</Text>
      </View>

      <View style={styles.quickActions}>
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => navigation.navigate('AvailableCommissions')}
        >
          <Ionicons name="briefcase" size={24} color="#2196F3" />
          <Text style={styles.actionText}>可接委托</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => navigation.navigate('LawyerAnalytics', undefined)}
        >
          <Ionicons name="analytics" size={24} color="#2196F3" />
          <Text style={styles.actionText}>数据分析</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => navigation.navigate('LawyerReviews', { lawyerId: 'current_lawyer', lawyerName: '我的评价' })}
        >
          <Ionicons name="star" size={24} color="#2196F3" />
          <Text style={styles.actionText}>客户评价</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>最新委托</Text>
      
      <FlatList
        data={lawyers}
        renderItem={({ item }) => (
          <LawyerCard lawyer={item} onPress={handleLawyerPress} />
        )}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        scrollEnabled={false}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background.secondary,
  },
  header: {
    padding: SPACING.lg,
    paddingTop: 60,
    backgroundColor: COLORS.background.primary,
  },
  title: {
    fontSize: FONT_SIZES.xxxl,
    fontWeight: 'bold',
    color: COLORS.text.primary,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text.secondary,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: SPACING.lg,
    backgroundColor: COLORS.background.primary,
    marginTop: SPACING.md,
  },
  actionButton: {
    alignItems: 'center',
    padding: SPACING.md,
  },
  actionText: {
    marginTop: SPACING.xs,
    fontSize: FONT_SIZES.xs,
    color: COLORS.text.primary,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    margin: SPACING.lg,
    marginBottom: SPACING.md,
    color: COLORS.text.primary,
  },
  requestCard: {
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
  },
  requestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
  },
  requestTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: 'bold',
    color: COLORS.text.primary,
    flex: 1,
    marginRight: SPACING.md,
  },
  urgencyBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: 12,
  },
  urgencyhigh: {
    backgroundColor: COLORS.error + '20',
  },
  urgencymedium: {
    backgroundColor: COLORS.warning + '20',
  },
  urgencylow: {
    backgroundColor: COLORS.success + '20',
  },
  urgencyText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    color: COLORS.text.primary,
  },
  requestDescription: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    marginBottom: SPACING.md,
    lineHeight: 20,
  },
  requestFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  requestBudget: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.primary,
  },
  requestLocation: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.text.secondary,
  },
});
