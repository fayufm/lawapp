import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NavigationProps } from '../types';
import Card from '../components/common/Card';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import Button from '../components/common/Button';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS } from '../constants';
import { useAuth } from '../contexts/AuthContext';

interface CaseItem {
  id: string;
  title: string;
  description: string;
  status: 'active' | 'pending' | 'completed' | 'cancelled';
  clientName: string;
  createdAt: Date;
  updatedAt: Date;
  category: string;
  priority: 'high' | 'medium' | 'low';
}

const MOCK_CASES: CaseItem[] = [
  {
    id: '1',
    title: '劳动合同纠纷案',
    description: '客户因公司违法解除劳动合同，要求经济补偿',
    status: 'active',
    clientName: '张三',
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-20'),
    category: '劳动法',
    priority: 'high',
  },
  {
    id: '2',
    title: '房产买卖纠纷',
    description: '房屋买卖合同违约，要求退还定金',
    status: 'pending',
    clientName: '李四',
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-18'),
    category: '房产法',
    priority: 'medium',
  },
  {
    id: '3',
    title: '交通事故赔偿',
    description: '交通事故责任认定及赔偿金额协商',
    status: 'completed',
    clientName: '王五',
    createdAt: new Date('2023-12-20'),
    updatedAt: new Date('2024-01-05'),
    category: '交通事故',
    priority: 'low',
  },
];

export default function MyCasesScreen({ navigation }: NavigationProps<'MyCases'>) {
  const { user } = useAuth();
  const [cases, setCases] = useState<CaseItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<string>('all');

  useEffect(() => {
    loadCases();
  }, []);

  const loadCases = async () => {
    try {
      setLoading(true);
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1000));
      setCases(MOCK_CASES);
    } catch (error) {
      Alert.alert('错误', '加载案件列表失败');
    } finally {
      setLoading(false);
    }
  };

  const handleCasePress = (caseItem: CaseItem) => {
    navigation.navigate('CaseDetail', { caseId: caseItem.id });
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadCases();
    setRefreshing(false);
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active': return '进行中';
      case 'pending': return '待处理';
      case 'completed': return '已完成';
      case 'cancelled': return '已取消';
      default: return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return COLORS.primary;
      case 'pending': return COLORS.warning;
      case 'completed': return COLORS.success;
      case 'cancelled': return COLORS.textSecondary;
      default: return COLORS.textSecondary;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return COLORS.error;
      case 'medium': return COLORS.warning;
      case 'low': return COLORS.success;
      default: return COLORS.textSecondary;
    }
  };

  const filteredCases = selectedStatus === 'all' 
    ? cases 
    : cases.filter(case_ => case_.status === selectedStatus);

  const renderCaseItem = ({ item }: { item: CaseItem }) => (
    <TouchableOpacity
      onPress={() => Alert.alert('案件详情', '案件详情页面开发中...')}
    >
      <Card style={styles.caseCard}>
        <View style={styles.caseHeader}>
          <Text style={styles.caseTitle} numberOfLines={1}>{item.title}</Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
            <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
              {getStatusText(item.status)}
            </Text>
          </View>
        </View>

        <Text style={styles.caseDescription} numberOfLines={2}>
          {item.description}
        </Text>

        <View style={styles.caseInfo}>
          <View style={styles.infoItem}>
            <Ionicons name="person-outline" size={14} color={COLORS.textSecondary} />
            <Text style={styles.infoText}>{item.clientName}</Text>
          </View>
          
          <View style={styles.infoItem}>
            <Ionicons name="folder-outline" size={14} color={COLORS.textSecondary} />
            <Text style={styles.infoText}>{item.category}</Text>
          </View>
          
          <View style={styles.infoItem}>
            <Ionicons name="flag-outline" size={14} color={getPriorityColor(item.priority)} />
            <Text style={[styles.infoText, { color: getPriorityColor(item.priority) }]}>
              {item.priority === 'high' ? '高' : item.priority === 'medium' ? '中' : '低'}
            </Text>
          </View>
        </View>

        <View style={styles.caseFooter}>
          <Text style={styles.dateText}>
            更新于 {item.updatedAt.toLocaleDateString()}
          </Text>
          <TouchableOpacity style={styles.actionButton}>
            <Text style={styles.actionButtonText}>查看详情</Text>
            <Ionicons name="chevron-forward" size={16} color={COLORS.primary} />
          </TouchableOpacity>
        </View>
      </Card>
    </TouchableOpacity>
  );

  const renderStatusFilter = () => (
    <View style={styles.filterContainer}>
      {[
        { key: 'all', label: '全部' },
        { key: 'active', label: '进行中' },
        { key: 'pending', label: '待处理' },
        { key: 'completed', label: '已完成' },
      ].map(filter => (
        <TouchableOpacity
          key={filter.key}
          style={[
            styles.filterButton,
            selectedStatus === filter.key && styles.filterButtonActive
          ]}
          onPress={() => setSelectedStatus(filter.key)}
        >
          <Text style={[
            styles.filterButtonText,
            selectedStatus === filter.key && styles.filterButtonTextActive
          ]}>
            {filter.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <LoadingSpinner text="加载案件中..." />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>我的案件</Text>
      </View>

      {renderStatusFilter()}

      {filteredCases.length === 0 ? (
        <EmptyState
          icon="briefcase-outline"
          title="暂无案件"
          message={selectedStatus === 'all' ? "您还没有任何案件" : `暂无${getStatusText(selectedStatus)}的案件`}
          actionText="刷新"
          onAction={handleRefresh}
        />
      ) : (
        <FlatList
          data={filteredCases}
          renderItem={renderCaseItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[COLORS.primary]}
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 50,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
    backgroundColor: COLORS.white,
  },
  backButton: {
    marginRight: SPACING.md,
  },
  headerTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.white,
  },
  filterButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.round,
    marginRight: SPACING.md,
    backgroundColor: COLORS.background,
  },
  filterButtonActive: {
    backgroundColor: COLORS.primary,
  },
  filterButtonText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  filterButtonTextActive: {
    color: COLORS.white,
  },
  listContainer: {
    padding: SPACING.lg,
  },
  caseCard: {
    marginBottom: SPACING.md,
  },
  caseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  caseTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text,
    flex: 1,
    marginRight: SPACING.md,
  },
  statusBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
  },
  statusText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
  },
  caseDescription: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    lineHeight: 20,
    marginBottom: SPACING.md,
  },
  caseInfo: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: SPACING.md,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: SPACING.lg,
    marginBottom: SPACING.xs,
  },
  infoText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginLeft: SPACING.xs,
  },
  caseFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButtonText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.primary,
    fontWeight: '500',
    marginRight: SPACING.xs,
  },
});
