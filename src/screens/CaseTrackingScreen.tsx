import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import LawyerSelectionModal from '../components/common/LawyerSelectionModal';
import type { LawyerInfo } from '../components/common/LawyerSelectionModal';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS } from '../constants';
import { NavigationProps } from '../types';
import { CaseInfo, CaseStats } from '../types/case';
import { useAuth } from '../contexts/AuthContext';

export default function CaseTrackingScreen({ navigation }: NavigationProps<'CaseTracking'>) {
  const { user } = useAuth();
  const [cases, setCases] = useState<CaseInfo[]>([]);
  const [stats, setStats] = useState<CaseStats>({
    total: 0,
    active: 0,
    closed: 0,
    draft: 0,
    highPriority: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showLawyerModal, setShowLawyerModal] = useState(false);
  const [selectedCase, setSelectedCase] = useState<CaseInfo | null>(null);
  const [favoriteLawyers, setFavoriteLawyers] = useState<LawyerInfo[]>([]);
  const [chatLawyers, setChatLawyers] = useState<LawyerInfo[]>([]);

  useEffect(() => {
    loadCases();
    loadLawyers();
  }, []);

  const loadCases = async () => {
    try {
      setLoading(true);
      // 模拟从本地存储或API加载案件数据
      const mockCases: CaseInfo[] = [
        {
          id: '1',
          caseNumber: 'CASE-2024-001',
          title: '劳动合同纠纷',
          description: '与前雇主关于加班费和补偿金的争议',
          category: '劳动法',
          status: 'active',
          priority: 'high',
          clientId: user?.id || '',
          clientName: user?.name || '',
          createdDate: new Date('2024-01-15'),
          updatedDate: new Date('2024-01-20'),
          courtDate: new Date('2024-02-15'),
          evidence: [],
          progress: [
            {
              id: '1',
              date: new Date('2024-01-15'),
              title: '案件创建',
              description: '初始案件信息录入完成',
              status: 'completed',
              createdBy: user?.id || '',
            },
            {
              id: '2',
              date: new Date('2024-01-18'),
              title: '收集证据',
              description: '正在收集相关劳动合同和工资单',
              status: 'in_progress',
              createdBy: user?.id || '',
            },
          ],
          tags: ['劳动法', '合同纠纷', '加班费'],
          isSharedWithLawyer: false,
        },
      ];

      setCases(mockCases);
      
      // 计算统计数据
      const newStats: CaseStats = {
        total: mockCases.length,
        active: mockCases.filter(c => c.status === 'active').length,
        closed: mockCases.filter(c => c.status === 'closed').length,
        draft: mockCases.filter(c => c.status === 'draft').length,
        highPriority: mockCases.filter(c => c.priority === 'high' || c.priority === 'urgent').length,
      };
      setStats(newStats);
    } catch (error) {
      console.error('加载案件失败:', error);
      Alert.alert('错误', '加载案件信息失败，请重试');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadCases();
  };

  const handleAddCase = () => {
    navigation.navigate('AddCase');
  };

  const handleCasePress = (caseInfo: CaseInfo) => {
    navigation.navigate('CaseDetail', { caseId: caseInfo.id });
  };

  const loadLawyers = async () => {
    try {
      // 模拟加载收藏的律师
      const mockFavoriteLawyers: LawyerInfo[] = [
        {
          id: '1',
          name: '张律师',
          avatar: '',
          specialties: ['民事纠纷', '合同法'],
          rating: 4.8,
          experience: 8,
          location: '北京',
          verified: true,
        },
        {
          id: '2',
          name: '李律师',
          avatar: '',
          specialties: ['刑事辩护', '经济犯罪'],
          rating: 4.9,
          experience: 12,
          location: '上海',
          verified: true,
        },
      ];

      // 模拟加载聊过天的律师
      const mockChatLawyers: LawyerInfo[] = [
        {
          id: '3',
          name: '王律师',
          avatar: '',
          specialties: ['劳动法', '社会保险'],
          rating: 4.7,
          experience: 6,
          location: '广州',
          verified: true,
        },
        {
          id: '4',
          name: '赵律师',
          avatar: '',
          specialties: ['房产纠纷', '物权法'],
          rating: 4.6,
          experience: 10,
          location: '深圳',
          verified: false,
        },
      ];

      setFavoriteLawyers(mockFavoriteLawyers);
      setChatLawyers(mockChatLawyers);
    } catch (error) {
      console.error('加载律师数据失败:', error);
    }
  };

  const handleShareWithLawyer = (caseInfo: CaseInfo) => {
    setSelectedCase(caseInfo);
    setShowLawyerModal(true);
  };

  const handleSelectLawyer = async (lawyer: LawyerInfo) => {
    if (!selectedCase) return;

    try {
      // 这里应该调用API发送给选中的律师
      Alert.alert(
        '发送成功',
        `案件「${selectedCase.title}」已发送给${lawyer.name}，请等待律师回复`
      );
      
      // 更新本地状态
      setCases(prev => prev.map(c => 
        c.id === selectedCase.id ? { 
          ...c, 
          isSharedWithLawyer: true,
          lawyerId: lawyer.id,
          lawyerName: lawyer.name
        } : c
      ));
    } catch (error) {
      Alert.alert('错误', '发送失败，请重试');
    }
  };

  const handleCloseLawyerModal = () => {
    setShowLawyerModal(false);
    setSelectedCase(null);
  };

  const getPriorityColor = (priority: CaseInfo['priority']) => {
    switch (priority) {
      case 'urgent': return COLORS.error;
      case 'high': return '#FF9800';
      case 'medium': return '#FFC107';
      case 'low': return COLORS.success;
      default: return COLORS.text.secondary;
    }
  };

  const getStatusColor = (status: CaseInfo['status']) => {
    switch (status) {
      case 'active': return COLORS.success;
      case 'draft': return COLORS.text.secondary;
      case 'closed': return COLORS.primary;
      case 'archived': return COLORS.text.disabled;
      default: return COLORS.text.secondary;
    }
  };

  const getStatusText = (status: CaseInfo['status']) => {
    switch (status) {
      case 'active': return '进行中';
      case 'draft': return '草稿';
      case 'closed': return '已结案';
      case 'archived': return '已归档';
      default: return '未知';
    }
  };

  const getPriorityText = (priority: CaseInfo['priority']) => {
    switch (priority) {
      case 'urgent': return '紧急';
      case 'high': return '高';
      case 'medium': return '中';
      case 'low': return '低';
      default: return '未设置';
    }
  };

  const renderStatsCard = () => (
    <View style={styles.statsCard}>
      <Text style={styles.statsTitle}>案件概览</Text>
      <View style={styles.statsGrid}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{stats.total}</Text>
          <Text style={styles.statLabel}>总计</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: COLORS.success }]}>{stats.active}</Text>
          <Text style={styles.statLabel}>进行中</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: COLORS.primary }]}>{stats.closed}</Text>
          <Text style={styles.statLabel}>已结案</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: COLORS.error }]}>{stats.highPriority}</Text>
          <Text style={styles.statLabel}>高优先级</Text>
        </View>
      </View>
    </View>
  );

  const renderCaseCard = (caseInfo: CaseInfo) => (
    <TouchableOpacity
      key={caseInfo.id}
      style={styles.caseCard}
      onPress={() => handleCasePress(caseInfo)}
    >
      <View style={styles.caseHeader}>
        <View style={styles.caseTitle}>
          <Text style={styles.caseTitleText}>{caseInfo.title}</Text>
          <Text style={styles.caseNumber}>{caseInfo.caseNumber}</Text>
        </View>
        <View style={styles.caseBadges}>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(caseInfo.status) + '20' }]}>
            <Text style={[styles.statusText, { color: getStatusColor(caseInfo.status) }]}>
              {getStatusText(caseInfo.status)}
            </Text>
          </View>
          <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(caseInfo.priority) + '20' }]}>
            <Text style={[styles.priorityText, { color: getPriorityColor(caseInfo.priority) }]}>
              {getPriorityText(caseInfo.priority)}
            </Text>
          </View>
        </View>
      </View>

      <Text style={styles.caseDescription} numberOfLines={2}>
        {caseInfo.description}
      </Text>

      <View style={styles.caseInfo}>
        <View style={styles.caseInfoItem}>
          <Ionicons name="folder-outline" size={16} color={COLORS.text.secondary} />
          <Text style={styles.caseInfoText}>{caseInfo.category}</Text>
        </View>
        <View style={styles.caseInfoItem}>
          <Ionicons name="calendar-outline" size={16} color={COLORS.text.secondary} />
          <Text style={styles.caseInfoText}>
            {caseInfo.updatedDate.toLocaleDateString('zh-CN')}
          </Text>
        </View>
        {caseInfo.courtDate && (
          <View style={styles.caseInfoItem}>
            <Ionicons name="time-outline" size={16} color={COLORS.error} />
            <Text style={[styles.caseInfoText, { color: COLORS.error }]}>
              开庭: {caseInfo.courtDate.toLocaleDateString('zh-CN')}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.caseFooter}>
        <View style={styles.caseProgress}>
          <Text style={styles.progressText}>
            进度: {caseInfo.progress.filter(p => p.status === 'completed').length}/{caseInfo.progress.length}
          </Text>
          <Text style={styles.evidenceText}>
            证据: {caseInfo.evidence.length} 个文件
          </Text>
        </View>
        <View style={styles.caseActions}>
          {!caseInfo.isSharedWithLawyer && (
            <TouchableOpacity
              style={styles.shareButton}
              onPress={() => handleShareWithLawyer(caseInfo)}
            >
              <Ionicons name="paper-plane-outline" size={14} color={COLORS.primary} />
              <Text style={styles.shareText}>发送给律师</Text>
            </TouchableOpacity>
          )}
          {caseInfo.isSharedWithLawyer && (
            <View style={styles.sharedBadge}>
              <Ionicons name="people-outline" size={14} color={COLORS.primary} />
              <Text style={styles.sharedText}>已共享</Text>
            </View>
          )}
        </View>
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
          <Ionicons name="arrow-back" size={24} color={COLORS.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>案件跟踪</Text>
        <TouchableOpacity style={styles.addButton} onPress={handleAddCase}>
          <Ionicons name="add" size={24} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {renderStatsCard()}

        <View style={styles.casesSection}>
          <Text style={styles.sectionTitle}>我的案件</Text>
          
          {cases.length === 0 ? (
            <EmptyState
              icon="briefcase-outline"
              title="暂无案件"
              message="您还没有添加任何案件，点击右上角的 + 号开始创建您的第一个案件"
              actionText="添加案件"
              onAction={handleAddCase}
            />
          ) : (
            cases.map(renderCaseCard)
          )}
        </View>
      </ScrollView>

      <LawyerSelectionModal
        visible={showLawyerModal}
        onClose={handleCloseLawyerModal}
        onSelectLawyer={handleSelectLawyer}
        favoriteLawyers={favoriteLawyers}
        chatLawyers={chatLawyers}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background.primary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.md,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border.light,
  },
  backButton: {
    padding: SPACING.sm,
  },
  headerTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.text.primary,
  },
  addButton: {
    padding: SPACING.sm,
  },
  content: {
    flex: 1,
  },
  statsCard: {
    backgroundColor: COLORS.white,
    margin: SPACING.md,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border.light,
  },
  statsTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text.primary,
    marginBottom: SPACING.md,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: 'bold',
    color: COLORS.text.primary,
  },
  statLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    marginTop: SPACING.xs,
  },
  casesSection: {
    padding: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text.primary,
    marginBottom: SPACING.md,
  },
  caseCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border.light,
  },
  caseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
  },
  caseTitle: {
    flex: 1,
    marginRight: SPACING.md,
  },
  caseTitleText: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text.primary,
    marginBottom: SPACING.xs,
  },
  caseNumber: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
  },
  caseBadges: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
    marginBottom: SPACING.xs,
  },
  statusText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
  },
  priorityBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
  },
  priorityText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
  },
  caseDescription: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text.secondary,
    lineHeight: 20,
    marginBottom: SPACING.md,
  },
  caseInfo: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: SPACING.md,
  },
  caseInfoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: SPACING.lg,
    marginBottom: SPACING.xs,
  },
  caseInfoText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    marginLeft: SPACING.xs,
  },
  caseFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  caseProgress: {
    flex: 1,
  },
  progressText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    marginBottom: SPACING.xs,
  },
  evidenceText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
  },
  sharedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary + '10',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
  },
  sharedText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.primary,
    marginLeft: SPACING.xs,
    fontWeight: '600',
  },
  caseActions: {
    alignItems: 'flex-end',
  },
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary + '10',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
    marginBottom: SPACING.xs,
  },
  shareText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.primary,
    marginLeft: SPACING.xs,
    fontWeight: '600',
  },
});
