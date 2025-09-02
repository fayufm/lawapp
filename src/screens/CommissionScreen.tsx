import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { NavigationProps } from '../types';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS } from '../constants';
import { useTheme } from '../contexts/ThemeContext';
import { Commission } from '../types/commission';

export default function CommissionScreen({ navigation }: NavigationProps<'Commission'>) {
  const { user } = useAuth();
  const { colors } = useTheme();
  const styles = createStyles(colors);
  
  const [commissions, setCommissions] = useState<Commission[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadCommissions();
  }, []);

  const loadCommissions = async () => {
    setLoading(true);
    try {
      // TODO: 实现API调用
      // const data = await commissionService.getMyCommissions();
      // setCommissions(data);
      
      // 模拟数据
      const mockData: Commission[] = [
        {
          id: '1',
          clientId: 'client1',
          title: '合同纠纷咨询',
          description: '需要处理一起商业合同纠纷案件',
          category: 'commercial',
          budget: { min: 5000, max: 10000 },
          deadline: new Date('2025-10-01'),
          status: 'in_progress',
          attachments: [],
          urgency: 'medium',
          createdAt: new Date('2025-09-01'),
          updatedAt: new Date('2025-09-02'),
          bidsCount: 3,
        },
        {
          id: '2',
          clientId: 'client2',
          title: '劳动争议处理',
          description: '员工离职补偿金争议',
          category: 'labor',
          budget: { min: 3000, max: 6000 },
          deadline: new Date('2025-09-15'),
          status: 'bidding',
          attachments: [],
          urgency: 'high',
          createdAt: new Date('2025-08-28'),
          updatedAt: new Date('2025-09-01'),
          bidsCount: 5,
        }
      ];
      setCommissions(mockData);
    } catch (error) {
      Alert.alert('错误', '加载委托信息失败');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadCommissions();
    setRefreshing(false);
  };

  const getStatusText = (status: Commission['status']) => {
    const statusMap = {
      published: '已发布',
      bidding: '投标中',
      assigned: '已分配',
      in_progress: '进行中',
      completed: '已完成',
      cancelled: '已取消',
    };
    return statusMap[status];
  };

  const getStatusColor = (status: Commission['status']) => {
    const colorMap = {
      published: colors.text.secondary,
      bidding: colors.warning,
      assigned: colors.info,
      in_progress: colors.primary,
      completed: colors.success,
      cancelled: colors.error,
    };
    return colorMap[status];
  };

  const getUrgencyColor = (urgency: Commission['urgency']) => {
    const colorMap = {
      low: colors.success,
      medium: colors.warning,
      high: colors.error,
      urgent: colors.error,
    };
    return colorMap[urgency];
  };

  const renderCommissionCard = (commission: Commission) => (
    <TouchableOpacity
      key={commission.id}
      style={styles.commissionCard}
      onPress={() => navigation.navigate('CommissionDetail', { commissionId: commission.id })}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle} numberOfLines={1}>
          {commission.title}
        </Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(commission.status) + '20' }]}>
          <Text style={[styles.statusText, { color: getStatusColor(commission.status) }]}>
            {getStatusText(commission.status)}
          </Text>
        </View>
      </View>
      
      <Text style={styles.cardDescription} numberOfLines={2}>
        {commission.description}
      </Text>
      
      <View style={styles.cardInfo}>
        <View style={styles.infoItem}>
          <Ionicons name="cash-outline" size={16} color={colors.text.secondary} />
          <Text style={styles.infoText}>
            ¥{commission.budget.min.toLocaleString()} - ¥{commission.budget.max.toLocaleString()}
          </Text>
        </View>
        
        <View style={styles.infoItem}>
          <Ionicons name="time-outline" size={16} color={colors.text.secondary} />
          <Text style={styles.infoText}>
            {new Date(commission.deadline).toLocaleDateString()}
          </Text>
        </View>
      </View>
      
      <View style={styles.cardFooter}>
        <View style={styles.urgencyContainer}>
          <View style={[styles.urgencyDot, { backgroundColor: getUrgencyColor(commission.urgency) }]} />
          <Text style={styles.urgencyText}>
            {commission.urgency === 'urgent' ? '紧急' : 
             commission.urgency === 'high' ? '高' :
             commission.urgency === 'medium' ? '中' : '低'}
          </Text>
        </View>
        
        {user?.userType === 'lawyer' && commission.status === 'bidding' && (
          <Text style={styles.bidsCount}>
            {commission.bidsCount} 人投标
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="briefcase-outline" size={64} color={colors.text.secondary} />
      <Text style={styles.emptyTitle}>
        {user?.userType === 'client' ? '暂无委托' : '暂无接单'}
      </Text>
      <Text style={styles.emptyDescription}>
        {user?.userType === 'client' 
          ? '发布您的第一个委托，寻找专业律师帮助'
          : '浏览可接取的委托，开始您的法律服务'
        }
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          {user?.userType === 'client' ? '我的委托' : '我的接单'}
        </Text>
        <TouchableOpacity
          style={styles.headerButton}
          onPress={() => {
            if (user?.userType === 'client') {
              navigation.navigate('CreateCommission');
            } else {
              navigation.navigate('AvailableCommissions');
            }
          }}
        >
          <Ionicons 
            name={user?.userType === 'client' ? 'add' : 'search'} 
            size={24} 
            color={colors.primary} 
          />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {user?.userType === 'client' && (
          <TouchableOpacity
            style={styles.createButton}
            onPress={() => navigation.navigate('CreateCommission')}
          >
            <Ionicons name="add-circle" size={24} color={colors.primary} />
            <Text style={styles.createButtonText}>发布新委托</Text>
            <Ionicons name="chevron-forward" size={20} color={colors.text.secondary} />
          </TouchableOpacity>
        )}

        {user?.userType === 'lawyer' && (
          <TouchableOpacity
            style={styles.browseButton}
            onPress={() => navigation.navigate('AvailableCommissions')}
          >
            <Ionicons name="search-circle" size={24} color={colors.success} />
            <Text style={styles.browseButtonText}>浏览可接委托</Text>
            <Ionicons name="chevron-forward" size={20} color={colors.text.secondary} />
          </TouchableOpacity>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {commissions.length > 0 ? '最近委托' : ''}
          </Text>
          
          {commissions.length > 0 ? (
            commissions.map(renderCommissionCard)
          ) : (
            renderEmptyState()
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const createStyles = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.secondary,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 50,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
    backgroundColor: colors.background.primary,
  },
  headerTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: colors.text.primary,
  },
  headerButton: {
    padding: SPACING.sm,
  },
  content: {
    flex: 1,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.primary,
    margin: SPACING.md,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: colors.primary + '30',
  },
  createButtonText: {
    flex: 1,
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: colors.primary,
    marginLeft: SPACING.md,
  },
  browseButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.primary,
    margin: SPACING.md,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: colors.success + '30',
  },
  browseButtonText: {
    flex: 1,
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: colors.success,
    marginLeft: SPACING.md,
  },
  section: {
    paddingHorizontal: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: SPACING.md,
  },
  commissionCard: {
    backgroundColor: colors.background.primary,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  cardTitle: {
    flex: 1,
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: colors.text.primary,
    marginRight: SPACING.sm,
  },
  statusBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
  },
  statusText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '500',
  },
  cardDescription: {
    fontSize: FONT_SIZES.sm,
    color: colors.text.secondary,
    lineHeight: 20,
    marginBottom: SPACING.md,
  },
  cardInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoText: {
    fontSize: FONT_SIZES.sm,
    color: colors.text.secondary,
    marginLeft: SPACING.xs,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  urgencyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  urgencyDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: SPACING.xs,
  },
  urgencyText: {
    fontSize: FONT_SIZES.sm,
    color: colors.text.secondary,
  },
  bidsCount: {
    fontSize: FONT_SIZES.sm,
    color: colors.primary,
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: SPACING.xxxl,
  },
  emptyTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: colors.text.primary,
    marginTop: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  emptyDescription: {
    fontSize: FONT_SIZES.md,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: SPACING.xl,
  },
});
