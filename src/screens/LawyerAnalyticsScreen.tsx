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
import Card from '../components/common/Card';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { COLORS, FONT_SIZES, SPACING } from '../constants';
import { NavigationProps } from '../types';
import { useAuth } from '../contexts/AuthContext';

const { width } = Dimensions.get('window');

interface AnalyticsData {
  totalConsultations: number;
  totalRevenue: number;
  averageRating: number;
  totalCases: number;
  monthlyData: {
    month: string;
    consultations: number;
    revenue: number;
  }[];
  specialtyBreakdown: {
    specialty: string;
    count: number;
    percentage: number;
  }[];
  clientSatisfaction: {
    excellent: number;
    good: number;
    average: number;
    poor: number;
  };
  responseTime: {
    average: number;
    fastest: number;
    slowest: number;
  };
}

export default function LawyerAnalyticsScreen({ navigation }: NavigationProps<'LawyerAnalytics'>) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'year'>('month');
  const [analytics, setAnalytics] = useState<AnalyticsData>({
    totalConsultations: 0,
    totalRevenue: 0,
    averageRating: 0,
    totalCases: 0,
    monthlyData: [],
    specialtyBreakdown: [],
    clientSatisfaction: {
      excellent: 0,
      good: 0,
      average: 0,
      poor: 0,
    },
    responseTime: {
      average: 0,
      fastest: 0,
      slowest: 0,
    },
  });

  useEffect(() => {
    loadAnalytics();
  }, [selectedPeriod]);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      
      // 模拟加载分析数据
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const mockAnalytics: AnalyticsData = {
        totalConsultations: 156,
        totalRevenue: 78500,
        averageRating: 4.7,
        totalCases: 23,
        monthlyData: [
          { month: '1月', consultations: 12, revenue: 6000 },
          { month: '2月', consultations: 18, revenue: 9000 },
          { month: '3月', consultations: 25, revenue: 12500 },
          { month: '4月', consultations: 22, revenue: 11000 },
          { month: '5月', consultations: 28, revenue: 14000 },
          { month: '6月', consultations: 31, revenue: 15500 },
          { month: '7月', consultations: 20, revenue: 10500 },
        ],
        specialtyBreakdown: [
          { specialty: '合同法', count: 45, percentage: 28.8 },
          { specialty: '劳动法', count: 38, percentage: 24.4 },
          { specialty: '房产纠纷', count: 32, percentage: 20.5 },
          { specialty: '婚姻家庭', count: 25, percentage: 16.0 },
          { specialty: '其他', count: 16, percentage: 10.3 },
        ],
        clientSatisfaction: {
          excellent: 78,
          good: 52,
          average: 18,
          poor: 8,
        },
        responseTime: {
          average: 2.5,
          fastest: 0.5,
          slowest: 8.0,
        },
      };
      
      setAnalytics(mockAnalytics);
    } catch (error) {
      console.error('Load analytics error:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return `¥${amount.toLocaleString()}`;
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  const renderStatCard = (title: string, value: string, subtitle?: string, icon?: string, color?: string) => (
    <Card style={[styles.statCard, { backgroundColor: color || COLORS.white }]}>
      <View style={styles.statHeader}>
        {icon && (
          <Ionicons 
            name={icon as any} 
            size={24} 
            color={color ? COLORS.white : COLORS.primary} 
          />
        )}
        <Text style={[styles.statTitle, { color: color ? COLORS.white : COLORS.text }]}>
          {title}
        </Text>
      </View>
      <Text style={[styles.statValue, { color: color ? COLORS.white : COLORS.text }]}>
        {value}
      </Text>
      {subtitle && (
        <Text style={[styles.statSubtitle, { color: color ? COLORS.white : COLORS.textSecondary }]}>
          {subtitle}
        </Text>
      )}
    </Card>
  );

  const renderChart = () => {
    const maxRevenue = Math.max(...analytics.monthlyData.map(d => d.revenue));
    
    return (
      <Card style={styles.chartCard}>
        <Text style={styles.chartTitle}>收入趋势</Text>
        <View style={styles.chart}>
          {analytics.monthlyData.map((data, index) => {
            const height = (data.revenue / maxRevenue) * 120;
            return (
              <View key={index} style={styles.chartBar}>
                <View 
                  style={[
                    styles.bar, 
                    { 
                      height: height,
                      backgroundColor: COLORS.primary,
                    }
                  ]} 
                />
                <Text style={styles.barLabel}>{data.month}</Text>
                <Text style={styles.barValue}>{formatCurrency(data.revenue)}</Text>
              </View>
            );
          })}
        </View>
      </Card>
    );
  };

  const renderSpecialtyBreakdown = () => (
    <Card style={styles.section}>
      <Text style={styles.sectionTitle}>专业领域分布</Text>
      {analytics.specialtyBreakdown.map((item, index) => (
        <View key={index} style={styles.specialtyItem}>
          <View style={styles.specialtyInfo}>
            <Text style={styles.specialtyName}>{item.specialty}</Text>
            <Text style={styles.specialtyCount}>{item.count}次咨询</Text>
          </View>
          <View style={styles.specialtyBar}>
            <View 
              style={[
                styles.specialtyProgress,
                { 
                  width: `${item.percentage}%`,
                  backgroundColor: COLORS.primary,
                }
              ]} 
            />
          </View>
          <Text style={styles.specialtyPercentage}>{formatPercentage(item.percentage)}</Text>
        </View>
      ))}
    </Card>
  );

  const renderSatisfactionChart = () => {
    const total = Object.values(analytics.clientSatisfaction).reduce((sum, val) => sum + val, 0);
    
    return (
      <Card style={styles.section}>
        <Text style={styles.sectionTitle}>客户满意度</Text>
        <View style={styles.satisfactionChart}>
          {Object.entries(analytics.clientSatisfaction).map(([key, value], index) => {
            const percentage = (value / total) * 100;
            const colors = [COLORS.success, COLORS.primary, COLORS.warning, COLORS.error];
            const labels = ['优秀', '良好', '一般', '差'];
            
            return (
              <View key={key} style={styles.satisfactionItem}>
                <View 
                  style={[
                    styles.satisfactionBar,
                    { 
                      backgroundColor: colors[index],
                      width: `${percentage}%`,
                    }
                  ]} 
                />
                <View style={styles.satisfactionLabel}>
                  <Text style={styles.satisfactionText}>{labels[index]}</Text>
                  <Text style={styles.satisfactionValue}>{value}人 ({formatPercentage(percentage)})</Text>
                </View>
              </View>
            );
          })}
        </View>
      </Card>
    );
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <LoadingSpinner text="加载数据分析中..." />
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
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>数据分析</Text>
      </View>

      {/* 时间段选择 */}
      <View style={styles.periodSelector}>
        {(['week', 'month', 'year'] as const).map((period) => (
          <TouchableOpacity
            key={period}
            style={[
              styles.periodButton,
              selectedPeriod === period && styles.periodButtonActive
            ]}
            onPress={() => setSelectedPeriod(period)}
          >
            <Text style={[
              styles.periodText,
              selectedPeriod === period && styles.periodTextActive
            ]}>
              {period === 'week' ? '本周' : period === 'month' ? '本月' : '本年'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* 核心指标 */}
      <View style={styles.statsGrid}>
        {renderStatCard(
          '总咨询数',
          analytics.totalConsultations.toString(),
          '累计服务客户',
          'people',
          COLORS.primary
        )}
        {renderStatCard(
          '总收入',
          formatCurrency(analytics.totalRevenue),
          '累计收入金额',
          'card',
          COLORS.success
        )}
        {renderStatCard(
          '平均评分',
          analytics.averageRating.toFixed(1),
          '客户评价',
          'star',
          COLORS.warning
        )}
        {renderStatCard(
          '案件数量',
          analytics.totalCases.toString(),
          '正在处理',
          'document-text',
          COLORS.secondary
        )}
      </View>

      {/* 收入趋势图 */}
      {renderChart()}

      {/* 专业领域分布 */}
      {renderSpecialtyBreakdown()}

      {/* 客户满意度 */}
      {renderSatisfactionChart()}

      {/* 响应时间分析 */}
      <Card style={styles.section}>
        <Text style={styles.sectionTitle}>响应时间分析</Text>
        <View style={styles.responseTimeGrid}>
          <View style={styles.responseTimeItem}>
            <Text style={styles.responseTimeLabel}>平均响应</Text>
            <Text style={styles.responseTimeValue}>{analytics.responseTime.average}小时</Text>
          </View>
          <View style={styles.responseTimeItem}>
            <Text style={styles.responseTimeLabel}>最快响应</Text>
            <Text style={styles.responseTimeValue}>{analytics.responseTime.fastest}小时</Text>
          </View>
          <View style={styles.responseTimeItem}>
            <Text style={styles.responseTimeLabel}>最慢响应</Text>
            <Text style={styles.responseTimeValue}>{analytics.responseTime.slowest}小时</Text>
          </View>
        </View>
      </Card>

      {/* 改进建议 */}
      <Card style={styles.section}>
        <Text style={styles.sectionTitle}>改进建议</Text>
        <View style={styles.suggestion}>
          <Ionicons name="bulb" size={20} color={COLORS.warning} />
          <Text style={styles.suggestionText}>
            您的平均响应时间为2.5小时，建议保持在2小时内以提升客户满意度
          </Text>
        </View>
        <View style={styles.suggestion}>
          <Ionicons name="trending-up" size={20} color={COLORS.success} />
          <Text style={styles.suggestionText}>
            合同法咨询占比最高，可考虑在此领域深化专业能力
          </Text>
        </View>
        <View style={styles.suggestion}>
          <Ionicons name="star" size={20} color={COLORS.primary} />
          <Text style={styles.suggestionText}>
            客户满意度较高，继续保持优质服务水平
          </Text>
        </View>
      </Card>
    </ScrollView>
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
  periodSelector: {
    flexDirection: 'row',
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.md,
    backgroundColor: COLORS.white,
    borderRadius: 8,
    padding: 4,
  },
  periodButton: {
    flex: 1,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
    borderRadius: 6,
  },
  periodButtonActive: {
    backgroundColor: COLORS.primary,
  },
  periodText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  periodTextActive: {
    color: COLORS.white,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: SPACING.lg,
    marginTop: SPACING.md,
  },
  statCard: {
    width: (width - SPACING.lg * 3) / 2,
    marginRight: SPACING.md,
    marginBottom: SPACING.md,
    padding: SPACING.md,
  },
  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  statTitle: {
    fontSize: FONT_SIZES.sm,
    marginLeft: SPACING.sm,
    fontWeight: '600',
  },
  statValue: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    marginBottom: SPACING.xs,
  },
  statSubtitle: {
    fontSize: FONT_SIZES.xs,
  },
  chartCard: {
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.md,
    padding: SPACING.lg,
  },
  chartTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.lg,
  },
  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 160,
  },
  chartBar: {
    alignItems: 'center',
    flex: 1,
  },
  bar: {
    width: 20,
    borderRadius: 2,
    marginBottom: SPACING.sm,
  },
  barLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  barValue: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.text,
    fontWeight: '600',
  },
  section: {
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  specialtyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  specialtyInfo: {
    width: 80,
  },
  specialtyName: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
    fontWeight: '600',
  },
  specialtyCount: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
  },
  specialtyBar: {
    flex: 1,
    height: 8,
    backgroundColor: COLORS.lightGray,
    borderRadius: 4,
    marginHorizontal: SPACING.md,
  },
  specialtyProgress: {
    height: '100%',
    borderRadius: 4,
  },
  specialtyPercentage: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
    fontWeight: '600',
    width: 40,
    textAlign: 'right',
  },
  satisfactionChart: {
    marginTop: SPACING.sm,
  },
  satisfactionItem: {
    marginBottom: SPACING.md,
  },
  satisfactionBar: {
    height: 8,
    borderRadius: 4,
    marginBottom: SPACING.xs,
  },
  satisfactionLabel: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  satisfactionText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
    fontWeight: '600',
  },
  satisfactionValue: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  responseTimeGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  responseTimeItem: {
    alignItems: 'center',
    flex: 1,
  },
  responseTimeLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  responseTimeValue: {
    fontSize: FONT_SIZES.lg,
    color: COLORS.text,
    fontWeight: 'bold',
  },
  suggestion: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
  },
  suggestionText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
    marginLeft: SPACING.sm,
    flex: 1,
    lineHeight: 20,
  },
});
