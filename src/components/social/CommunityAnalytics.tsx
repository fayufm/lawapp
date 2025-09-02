import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS } from '../../constants';
import { CommunityType } from '../../types/community';
import { analyticsService, CommunityAnalytics } from '../../services/analyticsService';

interface Props {
  communityType: CommunityType;
  visible: boolean;
  onClose: () => void;
}

const { width } = Dimensions.get('window');

export const CommunityAnalyticsModal: React.FC<Props> = ({
  communityType,
  visible,
  onClose,
}) => {
  const [analytics, setAnalytics] = useState<CommunityAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState<'overview' | 'trends' | 'users'>('overview');

  useEffect(() => {
    if (visible) {
      loadAnalytics();
    }
  }, [visible, communityType]);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const data = await analyticsService.getCommunityAnalytics(communityType);
      setAnalytics(data);
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCommunityName = (type: CommunityType): string => {
    switch (type) {
      case 'lawyer':
        return '律师社区';
      case 'user':
        return '用户社区';
      case 'common':
        return '共同社区';
      default:
        return '社区';
    }
  };

  const formatNumber = (num: number): string => {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`;
    } else if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`;
    }
    return num.toString();
  };

  const renderOverviewTab = () => {
    if (!analytics) return null;

    const { stats } = analytics;

    return (
      <ScrollView style={styles.tabContent}>
        {/* Key Metrics */}
        <View style={styles.metricsGrid}>
          <View style={styles.metricCard}>
            <Ionicons name="document-text" size={24} color={COLORS.primary} />
            <Text style={styles.metricValue}>{formatNumber(stats.totalPosts)}</Text>
            <Text style={styles.metricLabel}>总帖子数</Text>
          </View>
          <View style={styles.metricCard}>
            <Ionicons name="chatbubbles" size={24} color={COLORS.secondary} />
            <Text style={styles.metricValue}>{formatNumber(stats.totalComments)}</Text>
            <Text style={styles.metricLabel}>总评论数</Text>
          </View>
          <View style={styles.metricCard}>
            <Ionicons name="heart" size={24} color={COLORS.error} />
            <Text style={styles.metricValue}>{formatNumber(stats.totalLikes)}</Text>
            <Text style={styles.metricLabel}>总点赞数</Text>
          </View>
          <View style={styles.metricCard}>
            <Ionicons name="people" size={24} color={COLORS.success} />
            <Text style={styles.metricValue}>{formatNumber(stats.activeUsers)}</Text>
            <Text style={styles.metricLabel}>活跃用户</Text>
          </View>
        </View>

        {/* Engagement Metrics */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>参与度指标</Text>
          <View style={styles.engagementCard}>
            <View style={styles.engagementRow}>
              <Text style={styles.engagementLabel}>参与率</Text>
              <Text style={styles.engagementValue}>
                {stats.engagementRate.toFixed(1)}%
              </Text>
            </View>
            <View style={styles.engagementRow}>
              <Text style={styles.engagementLabel}>增长率</Text>
              <Text style={[
                styles.engagementValue,
                { color: stats.growthRate >= 0 ? COLORS.success : COLORS.error }
              ]}>
                {stats.growthRate >= 0 ? '+' : ''}{stats.growthRate.toFixed(1)}%
              </Text>
            </View>
          </View>
        </View>

        {/* Top Tags */}
        {stats.topTags.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>热门标签</Text>
            <View style={styles.tagsContainer}>
              {stats.topTags.slice(0, 8).map((tag, index) => (
                <View key={index} style={styles.tagItem}>
                  <Text style={styles.tagText}>{tag.tag}</Text>
                  <Text style={styles.tagCount}>{tag.count}</Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    );
  };

  const renderTrendsTab = () => {
    if (!analytics) return null;

    return (
      <ScrollView style={styles.tabContent}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>7天趋势</Text>
          <View style={styles.chartContainer}>
            {analytics.timeSeriesData.map((data, index) => (
              <View key={index} style={styles.chartBar}>
                <View style={styles.barContainer}>
                  <View style={[
                    styles.bar,
                    { height: Math.max(data.posts * 3, 10) }
                  ]} />
                </View>
                <Text style={styles.chartLabel}>
                  {new Date(data.date).getDate()}
                </Text>
                <Text style={styles.chartValue}>{data.posts}</Text>
              </View>
            ))}
          </View>
          <Text style={styles.chartDescription}>每日发帖数量</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>活跃度分析</Text>
          <View style={styles.activityGrid}>
            {analytics.timeSeriesData.map((data, index) => (
              <View key={index} style={styles.activityItem}>
                <Text style={styles.activityDate}>
                  {new Date(data.date).toLocaleDateString('zh-CN', { 
                    month: 'short', 
                    day: 'numeric' 
                  })}
                </Text>
                <Text style={styles.activityPosts}>帖子: {data.posts}</Text>
                <Text style={styles.activityComments}>评论: {data.comments}</Text>
                <Text style={styles.activityUsers}>用户: {data.activeUsers}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    );
  };

  const renderUsersTab = () => {
    if (!analytics) return null;

    return (
      <ScrollView style={styles.tabContent}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>用户统计</Text>
          <View style={styles.userStatsCard}>
            <View style={styles.userStatRow}>
              <Text style={styles.userStatLabel}>活跃用户数</Text>
              <Text style={styles.userStatValue}>{analytics.stats.activeUsers}</Text>
            </View>
            <View style={styles.userStatRow}>
              <Text style={styles.userStatLabel}>平均参与度</Text>
              <Text style={styles.userStatValue}>
                {analytics.stats.engagementRate.toFixed(1)}%
              </Text>
            </View>
            <View style={styles.userStatRow}>
              <Text style={styles.userStatLabel}>人均发帖</Text>
              <Text style={styles.userStatValue}>
                {analytics.stats.activeUsers > 0 
                  ? (analytics.stats.totalPosts / analytics.stats.activeUsers).toFixed(1)
                  : '0'
                }
              </Text>
            </View>
          </View>
        </View>

        {analytics.topUsers.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>活跃用户排行</Text>
            {analytics.topUsers.slice(0, 10).map((user, index) => (
              <View key={user.userId} style={styles.userRankItem}>
                <View style={styles.userRankLeft}>
                  <Text style={styles.userRankNumber}>#{index + 1}</Text>
                  <Text style={styles.userRankId}>用户{user.userId.slice(-4)}</Text>
                </View>
                <View style={styles.userRankRight}>
                  <Text style={styles.userRankScore}>
                    {user.engagementScore}分
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    );
  };

  if (!visible) return null;

  return (
    <View style={styles.overlay}>
      <View style={styles.modal}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>{getCommunityName(communityType)}分析</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color={COLORS.text} />
          </TouchableOpacity>
        </View>

        {/* Tabs */}
        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tab, selectedTab === 'overview' && styles.activeTab]}
            onPress={() => setSelectedTab('overview')}
          >
            <Text style={[
              styles.tabText,
              selectedTab === 'overview' && styles.activeTabText
            ]}>
              概览
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, selectedTab === 'trends' && styles.activeTab]}
            onPress={() => setSelectedTab('trends')}
          >
            <Text style={[
              styles.tabText,
              selectedTab === 'trends' && styles.activeTabText
            ]}>
              趋势
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, selectedTab === 'users' && styles.activeTab]}
            onPress={() => setSelectedTab('users')}
          >
            <Text style={[
              styles.tabText,
              selectedTab === 'users' && styles.activeTabText
            ]}>
              用户
            </Text>
          </TouchableOpacity>
        </View>

        {/* Content */}
        {loading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>加载中...</Text>
          </View>
        ) : (
          <>
            {selectedTab === 'overview' && renderOverviewTab()}
            {selectedTab === 'trends' && renderTrendsTab()}
            {selectedTab === 'users' && renderUsersTab()}
          </>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modal: {
    backgroundColor: COLORS.background,
    borderRadius: BORDER_RADIUS.lg,
    width: width * 0.9,
    maxHeight: '80%',
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  title: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  closeButton: {
    padding: SPACING.xs,
  },
  tabs: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tab: {
    flex: 1,
    paddingVertical: SPACING.md,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: COLORS.primary,
  },
  tabText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
  },
  activeTabText: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  tabContent: {
    flex: 1,
    padding: SPACING.lg,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  loadingText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
  },
  metricCard: {
    width: '48%',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  metricValue: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: SPACING.xs,
  },
  metricLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  section: {
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  engagementCard: {
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
  },
  engagementRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
  },
  engagementLabel: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
  },
  engagementValue: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  tagItem: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  tagText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
    marginRight: SPACING.xs,
  },
  tagCount: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    backgroundColor: COLORS.border,
    paddingHorizontal: SPACING.xs,
    borderRadius: 10,
  },
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: 120,
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.sm,
  },
  chartBar: {
    alignItems: 'center',
    flex: 1,
  },
  barContainer: {
    height: 80,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  bar: {
    width: 20,
    backgroundColor: COLORS.primary,
    borderRadius: 2,
  },
  chartLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  chartValue: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.text,
    fontWeight: '600',
  },
  chartDescription: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  activityGrid: {
    gap: SPACING.sm,
  },
  activityItem: {
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
  },
  activityDate: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  activityPosts: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  activityComments: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  activityUsers: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  userStatsCard: {
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
  },
  userStatRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
  },
  userStatLabel: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
  },
  userStatValue: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  userRankItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.sm,
  },
  userRankLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userRankNumber: {
    fontSize: FONT_SIZES.md,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginRight: SPACING.md,
  },
  userRankId: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
  },
  userRankRight: {
    alignItems: 'flex-end',
  },
  userRankScore: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.success,
  },
});
