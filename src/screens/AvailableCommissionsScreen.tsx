import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { NavigationProps } from '../types';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS } from '../constants';
import { useTheme } from '../contexts/ThemeContext';
import { Commission } from '../types/commission';

const FILTER_CATEGORIES = [
  { key: 'all', label: '全部' },
  { key: 'civil', label: '民事' },
  { key: 'commercial', label: '商业' },
  { key: 'labor', label: '劳动' },
  { key: 'family', label: '家庭' },
  { key: 'other', label: '其他' },
];

export default function AvailableCommissionsScreen({ navigation }: NavigationProps<'AvailableCommissions'>) {
  const { user } = useAuth();
  const { colors } = useTheme();
  const styles = createStyles(colors);
  
  const [commissions, setCommissions] = useState<Commission[]>([]);
  const [filteredCommissions, setFilteredCommissions] = useState<Commission[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    loadAvailableCommissions();
  }, []);

  useEffect(() => {
    filterCommissions();
  }, [commissions, searchText, selectedCategory]);

  const loadAvailableCommissions = async () => {
    setLoading(true);
    try {
      // TODO: 实现API调用
      // const data = await commissionService.getAvailableCommissions();
      
      // 模拟数据
      const mockData: Commission[] = [
        {
          id: '1',
          clientId: 'client1',
          title: '合同纠纷咨询',
          description: '需要处理一起商业合同纠纷案件，涉及金额约50万元',
          category: 'commercial',
          budget: { min: 5000, max: 10000 },
          deadline: new Date('2025-10-01'),
          status: 'bidding',
          attachments: [],
          location: { city: '北京市', district: '朝阳区' },
          urgency: 'medium',
          createdAt: new Date('2025-09-01'),
          updatedAt: new Date('2025-09-02'),
          bidsCount: 3,
        },
        {
          id: '2',
          clientId: 'client2',
          title: '劳动争议处理',
          description: '员工离职补偿金争议，需要专业律师协助',
          category: 'labor',
          budget: { min: 3000, max: 6000 },
          deadline: new Date('2025-09-15'),
          status: 'bidding',
          attachments: [],
          location: { city: '上海市', district: '浦东新区' },
          urgency: 'high',
          createdAt: new Date('2025-08-28'),
          updatedAt: new Date('2025-09-01'),
          bidsCount: 5,
        },
        {
          id: '3',
          clientId: 'client3',
          title: '房产纠纷咨询',
          description: '购房合同纠纷，开发商延期交房问题',
          category: 'civil',
          budget: { min: 8000, max: 15000 },
          deadline: new Date('2025-09-20'),
          status: 'bidding',
          attachments: [],
          location: { city: '深圳市', district: '南山区' },
          urgency: 'urgent',
          createdAt: new Date('2025-08-30'),
          updatedAt: new Date('2025-09-02'),
          bidsCount: 2,
        },
        {
          id: '4',
          clientId: 'client4',
          title: '公司股权转让',
          description: '需要协助处理公司股权转让相关法律事务',
          category: 'commercial',
          budget: { min: 12000, max: 20000 },
          deadline: new Date('2025-10-15'),
          status: 'bidding',
          attachments: [],
          urgency: 'low',
          createdAt: new Date('2025-09-02'),
          updatedAt: new Date('2025-09-02'),
          bidsCount: 1,
        }
      ];
      setCommissions(mockData);
    } catch (error) {
      console.error('加载可接委托失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterCommissions = () => {
    let filtered = commissions;

    // 按类别过滤
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(commission => commission.category === selectedCategory);
    }

    // 按搜索文本过滤
    if (searchText.trim()) {
      const searchLower = searchText.toLowerCase();
      filtered = filtered.filter(commission =>
        commission.title.toLowerCase().includes(searchLower) ||
        commission.description.toLowerCase().includes(searchLower)
      );
    }

    // 按状态过滤（只显示投标中的）
    filtered = filtered.filter(commission => commission.status === 'bidding');

    setFilteredCommissions(filtered);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAvailableCommissions();
    setRefreshing(false);
  };

  const getCategoryText = (category: Commission['category']) => {
    const categoryMap = {
      civil: '民事法律',
      criminal: '刑事法律',
      commercial: '商业法律',
      labor: '劳动法律',
      family: '婚姻家庭',
      administrative: '行政法律',
      other: '其他'
    };
    return categoryMap[category];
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

  const getTimeRemaining = (deadline: Date) => {
    const now = new Date();
    const diff = deadline.getTime() - now.getTime();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    
    if (days <= 0) return '已截止';
    if (days === 1) return '今天截止';
    if (days <= 3) return `${days}天后截止`;
    return `${days}天后截止`;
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
        <View style={styles.priceContainer}>
          <Text style={styles.priceText}>
            ¥{commission.budget.min.toLocaleString()}-{commission.budget.max.toLocaleString()}
          </Text>
        </View>
      </View>
      
      <Text style={styles.cardDescription} numberOfLines={2}>
        {commission.description}
      </Text>
      
      <View style={styles.cardInfo}>
        <View style={styles.infoItem}>
          <Ionicons name="pricetag-outline" size={14} color={colors.text.secondary} />
          <Text style={styles.infoText}>{getCategoryText(commission.category)}</Text>
        </View>
        
        {commission.location && (
          <View style={styles.infoItem}>
            <Ionicons name="location-outline" size={14} color={colors.text.secondary} />
            <Text style={styles.infoText}>
              {commission.location.city} {commission.location.district}
            </Text>
          </View>
        )}
      </View>
      
      <View style={styles.cardFooter}>
        <View style={styles.leftFooter}>
          <View style={styles.urgencyContainer}>
            <View style={[styles.urgencyDot, { backgroundColor: getUrgencyColor(commission.urgency) }]} />
            <Text style={styles.urgencyText}>
              {commission.urgency === 'urgent' ? '紧急' : 
               commission.urgency === 'high' ? '高' :
               commission.urgency === 'medium' ? '中' : '低'}
            </Text>
          </View>
          
          <Text style={styles.bidsCount}>
            {commission.bidsCount} 人投标
          </Text>
        </View>
        
        <Text style={[
          styles.timeRemaining,
          { color: getTimeRemaining(commission.deadline).includes('天后') ? colors.text.secondary : colors.error }
        ]}>
          {getTimeRemaining(commission.deadline)}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>可接委托</Text>
        <View style={styles.headerRight} />
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={20} color={colors.text.secondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="搜索委托..."
            value={searchText}
            onChangeText={setSearchText}
            placeholderTextColor={colors.text.secondary}
          />
          {searchText.length > 0 && (
            <TouchableOpacity onPress={() => setSearchText('')}>
              <Ionicons name="close-circle" size={20} color={colors.text.secondary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView
        horizontal
        style={styles.filterContainer}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterContent}
      >
        {FILTER_CATEGORIES.map(category => (
          <TouchableOpacity
            key={category.key}
            style={[
              styles.filterItem,
              selectedCategory === category.key && styles.filterItemSelected
            ]}
            onPress={() => setSelectedCategory(category.key)}
          >
            <Text style={[
              styles.filterText,
              selectedCategory === category.key && styles.filterTextSelected
            ]}>
              {category.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.statsContainer}>
          <Text style={styles.statsText}>
            共找到 {filteredCommissions.length} 个可接委托
          </Text>
        </View>

        {filteredCommissions.length > 0 ? (
          filteredCommissions.map(renderCommissionCard)
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="search-outline" size={64} color={colors.text.secondary} />
            <Text style={styles.emptyTitle}>暂无匹配的委托</Text>
            <Text style={styles.emptyDescription}>
              {searchText || selectedCategory !== 'all' 
                ? '尝试调整搜索条件或筛选条件'
                : '当前没有可接取的委托，请稍后再试'
              }
            </Text>
          </View>
        )}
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
    alignItems: 'center',
    paddingTop: 50,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
    backgroundColor: colors.background.primary,
  },
  backButton: {
    padding: SPACING.sm,
    marginLeft: -SPACING.sm,
  },
  headerTitle: {
    flex: 1,
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: colors.text.primary,
    textAlign: 'center',
  },
  headerRight: {
    width: 40,
  },
  searchContainer: {
    backgroundColor: colors.background.primary,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.secondary,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    height: 44,
  },
  searchInput: {
    flex: 1,
    fontSize: FONT_SIZES.md,
    color: colors.text.primary,
    marginLeft: SPACING.sm,
  },
  filterContainer: {
    backgroundColor: colors.background.primary,
    paddingBottom: SPACING.md,
  },
  filterContent: {
    paddingHorizontal: SPACING.lg,
  },
  filterItem: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: colors.background.secondary,
    marginRight: SPACING.sm,
  },
  filterItemSelected: {
    backgroundColor: colors.primary,
  },
  filterText: {
    fontSize: FONT_SIZES.sm,
    color: colors.text.secondary,
  },
  filterTextSelected: {
    color: colors.background.primary,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  statsContainer: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  statsText: {
    fontSize: FONT_SIZES.sm,
    color: colors.text.secondary,
  },
  commissionCard: {
    backgroundColor: colors.background.primary,
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.md,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
  },
  cardTitle: {
    flex: 1,
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: colors.text.primary,
    marginRight: SPACING.sm,
  },
  priceContainer: {
    alignItems: 'flex-end',
  },
  priceText: {
    fontSize: FONT_SIZES.md,
    fontWeight: 'bold',
    color: colors.primary,
  },
  cardDescription: {
    fontSize: FONT_SIZES.sm,
    color: colors.text.secondary,
    lineHeight: 20,
    marginBottom: SPACING.md,
  },
  cardInfo: {
    flexDirection: 'row',
    marginBottom: SPACING.md,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: SPACING.lg,
  },
  infoText: {
    fontSize: FONT_SIZES.xs,
    color: colors.text.secondary,
    marginLeft: SPACING.xs,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  leftFooter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  urgencyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  urgencyDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: SPACING.xs,
  },
  urgencyText: {
    fontSize: FONT_SIZES.xs,
    color: colors.text.secondary,
  },
  bidsCount: {
    fontSize: FONT_SIZES.xs,
    color: colors.primary,
  },
  timeRemaining: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: SPACING.xxxl,
    paddingHorizontal: SPACING.xl,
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
  },
});
