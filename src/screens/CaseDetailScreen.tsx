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
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS } from '../constants';
import { NavigationProps } from '../types/navigation';

interface CaseDocument {
  id: string;
  name: string;
  type: 'contract' | 'evidence' | 'judgment' | 'other';
  uploadDate: Date;
  size: string;
}

interface CaseProgress {
  id: string;
  title: string;
  description: string;
  date: Date;
  status: 'completed' | 'current' | 'pending';
}

interface CaseDetail {
  id: string;
  title: string;
  description: string;
  category: string;
  status: 'pending' | 'in_progress' | 'resolved' | 'closed';
  priority: 'low' | 'normal' | 'high';
  lawyerId?: string;
  lawyerName?: string;
  clientId: string;
  clientName: string;
  createdAt: Date;
  updatedAt: Date;
  budget: {
    min: number;
    max: number;
  };
  location?: string;
  documents: CaseDocument[];
  progress: CaseProgress[];
  nextHearing?: Date;
  estimatedCompletion?: Date;
}

export default function CaseDetailScreen({ navigation, route }: NavigationProps<'CaseDetail'>) {
  const { caseId } = route.params;
  const { user } = useAuth();
  const { showToast } = useToast();
  const [caseDetail, setCaseDetail] = useState<CaseDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updating, setUpdating] = useState(false);

  // 模拟案件详情数据
  const MOCK_CASE_DETAIL: CaseDetail = {
    id: caseId,
    title: '房屋买卖合同纠纷',
    description: '因房屋买卖合同中关于交房时间和房屋质量条款存在争议，需要法律援助解决纠纷。',
    category: '房产纠纷',
    status: 'in_progress',
    priority: 'high',
    lawyerId: '1',
    lawyerName: '张律师',
    clientId: 'client1',
    clientName: '李先生',
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-20'),
    budget: { min: 5000, max: 10000 },
    location: '北京市朝阳区',
    documents: [
      {
        id: '1',
        name: '房屋买卖合同.pdf',
        type: 'contract',
        uploadDate: new Date('2024-01-15'),
        size: '2.3MB'
      },
      {
        id: '2',
        name: '房屋质量检测报告.pdf',
        type: 'evidence',
        uploadDate: new Date('2024-01-16'),
        size: '1.8MB'
      },
      {
        id: '3',
        name: '银行转账记录.jpg',
        type: 'evidence',
        uploadDate: new Date('2024-01-17'),
        size: '0.5MB'
      }
    ],
    progress: [
      {
        id: '1',
        title: '案件受理',
        description: '律师已接受案件，开始案件分析',
        date: new Date('2024-01-15'),
        status: 'completed'
      },
      {
        id: '2',
        title: '证据收集',
        description: '收集相关合同文件和证据材料',
        date: new Date('2024-01-16'),
        status: 'completed'
      },
      {
        id: '3',
        title: '法律分析',
        description: '分析合同条款和法律依据',
        date: new Date('2024-01-18'),
        status: 'current'
      },
      {
        id: '4',
        title: '协商谈判',
        description: '与对方进行协商谈判',
        date: new Date('2024-01-25'),
        status: 'pending'
      },
      {
        id: '5',
        title: '诉讼准备',
        description: '如协商失败，准备诉讼材料',
        date: new Date('2024-02-01'),
        status: 'pending'
      }
    ],
    nextHearing: new Date('2024-02-15'),
    estimatedCompletion: new Date('2024-03-15')
  };

  useEffect(() => {
    loadCaseDetail();
  }, []);

  const loadCaseDetail = async () => {
    try {
      setLoading(true);
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1000));
      setCaseDetail(MOCK_CASE_DETAIL);
    } catch (error) {
      showToast('加载案件详情失败', 'error');
      console.error('Load case detail error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadCaseDetail();
    setRefreshing(false);
  };

  const handleUpdateStatus = async (newStatus: string) => {
    if (!caseDetail) return;

    try {
      setUpdating(true);
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setCaseDetail(prev => prev ? { ...prev, status: newStatus as any, updatedAt: new Date() } : null);
      showToast('状态更新成功', 'success');
    } catch (error) {
      showToast('状态更新失败', 'error');
      console.error('Update status error:', error);
    } finally {
      setUpdating(false);
    }
  };

  const handleContactLawyer = () => {
    if (caseDetail?.lawyerId) {
      navigation.navigate('ChatDetail', {
        chatId: `case_${caseDetail.id}`,
        chatName: caseDetail.lawyerName || '律师',
        lawyerId: caseDetail.lawyerId
      });
    }
  };

  const handleViewDocument = (document: CaseDocument) => {
    Alert.alert('查看文档', `文档名称: ${document.name}\n文件大小: ${document.size}\n\n文档查看功能开发中...`);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return COLORS.warning;
      case 'in_progress': return COLORS.info;
      case 'resolved': return COLORS.success;
      case 'closed': return COLORS.gray;
      default: return COLORS.gray;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return '待处理';
      case 'in_progress': return '进行中';
      case 'resolved': return '已解决';
      case 'closed': return '已关闭';
      default: return '未知';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return COLORS.error;
      case 'normal': return COLORS.warning;
      case 'low': return COLORS.success;
      default: return COLORS.gray;
    }
  };

  const getPriorityText = (priority: string) => {
    switch (priority) {
      case 'high': return '高';
      case 'normal': return '中';
      case 'low': return '低';
      default: return '未知';
    }
  };

  const getDocumentIcon = (type: string) => {
    switch (type) {
      case 'contract': return 'document-text';
      case 'evidence': return 'camera';
      case 'judgment': return 'library';
      default: return 'document';
    }
  };

  const renderProgressItem = (item: CaseProgress, index: number) => {
    const isLast = index === caseDetail!.progress.length - 1;
    
    return (
      <View key={item.id} style={styles.progressItem}>
        <View style={styles.progressLeft}>
          <View style={[
            styles.progressDot,
            { backgroundColor: item.status === 'completed' ? COLORS.success : 
                              item.status === 'current' ? COLORS.primary : COLORS.lightGray }
          ]} />
          {!isLast && <View style={styles.progressLine} />}
        </View>
        <View style={styles.progressContent}>
          <Text style={[
            styles.progressTitle,
            { color: item.status === 'current' ? COLORS.primary : COLORS.text }
          ]}>
            {item.title}
          </Text>
          <Text style={styles.progressDescription}>{item.description}</Text>
          <Text style={styles.progressDate}>
            {item.date.toLocaleDateString()}
          </Text>
        </View>
      </View>
    );
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!caseDetail) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>案件详情加载失败</Text>
        <Button title="重试" onPress={loadCaseDetail} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>案件详情</Text>
        <TouchableOpacity
          onPress={handleContactLawyer}
          style={styles.contactButton}
        >
          <Ionicons name="chatbubble-outline" size={24} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[COLORS.primary]}
          />
        }
      >
        {/* 基本信息 */}
        <Card style={styles.section}>
          <View style={styles.titleRow}>
            <Text style={styles.caseTitle}>{caseDetail.title}</Text>
            <View style={styles.badges}>
              <View style={[styles.badge, { backgroundColor: getStatusColor(caseDetail.status) }]}>
                <Text style={styles.badgeText}>{getStatusText(caseDetail.status)}</Text>
              </View>
              <View style={[styles.badge, { backgroundColor: getPriorityColor(caseDetail.priority) }]}>
                <Text style={styles.badgeText}>优先级: {getPriorityText(caseDetail.priority)}</Text>
              </View>
            </View>
          </View>
          
          <Text style={styles.caseDescription}>{caseDetail.description}</Text>
          
          <View style={styles.infoGrid}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>案件类型</Text>
              <Text style={styles.infoValue}>{caseDetail.category}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>负责律师</Text>
              <Text style={styles.infoValue}>{caseDetail.lawyerName || '未分配'}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>预算范围</Text>
              <Text style={styles.infoValue}>¥{caseDetail.budget.min}-{caseDetail.budget.max}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>创建时间</Text>
              <Text style={styles.infoValue}>{caseDetail.createdAt.toLocaleDateString()}</Text>
            </View>
          </View>
        </Card>

        {/* 重要日期 */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>重要日期</Text>
          <View style={styles.dateGrid}>
            {caseDetail.nextHearing && (
              <View style={styles.dateItem}>
                <Ionicons name="calendar-outline" size={20} color={COLORS.primary} />
                <View style={styles.dateInfo}>
                  <Text style={styles.dateLabel}>下次开庭</Text>
                  <Text style={styles.dateValue}>{caseDetail.nextHearing.toLocaleDateString()}</Text>
                </View>
              </View>
            )}
            {caseDetail.estimatedCompletion && (
              <View style={styles.dateItem}>
                <Ionicons name="time-outline" size={20} color={COLORS.success} />
                <View style={styles.dateInfo}>
                  <Text style={styles.dateLabel}>预计完成</Text>
                  <Text style={styles.dateValue}>{caseDetail.estimatedCompletion.toLocaleDateString()}</Text>
                </View>
              </View>
            )}
          </View>
        </Card>

        {/* 案件进度 */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>案件进度</Text>
          <View style={styles.progressContainer}>
            {caseDetail.progress.map((item, index) => renderProgressItem(item, index))}
          </View>
        </Card>

        {/* 相关文档 */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>相关文档</Text>
          {caseDetail.documents.map(document => (
            <TouchableOpacity
              key={document.id}
              style={styles.documentItem}
              onPress={() => handleViewDocument(document)}
            >
              <Ionicons 
                name={getDocumentIcon(document.type) as any} 
                size={24} 
                color={COLORS.primary} 
              />
              <View style={styles.documentInfo}>
                <Text style={styles.documentName}>{document.name}</Text>
                <Text style={styles.documentMeta}>
                  {document.size} • {document.uploadDate.toLocaleDateString()}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={COLORS.gray} />
            </TouchableOpacity>
          ))}
        </Card>

        {/* 操作按钮 */}
        {user?.userType === 'lawyer' && (
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>案件操作</Text>
            <View style={styles.actionButtons}>
              <Button
                title="更新进度"
                onPress={() => Alert.alert('更新进度', '进度更新功能开发中...')}
                style={styles.actionButton}
              />
              <Button
                title="添加文档"
                onPress={() => Alert.alert('添加文档', '文档上传功能开发中...')}
                variant="outline"
                style={styles.actionButton}
              />
            </View>
          </Card>
        )}
      </ScrollView>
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
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backButton: {
    padding: SPACING.xs,
  },
  headerTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
  },
  contactButton: {
    padding: SPACING.xs,
  },
  content: {
    flex: 1,
  },
  section: {
    margin: SPACING.md,
    marginBottom: 0,
  },
  titleRow: {
    marginBottom: SPACING.md,
  },
  caseTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
  },
  badge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
  },
  badgeText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.white,
  },
  caseDescription: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    lineHeight: 22,
    marginBottom: SPACING.lg,
  },
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
  },
  infoItem: {
    flex: 1,
    minWidth: '45%',
  },
  infoLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  infoValue: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  dateGrid: {
    gap: SPACING.md,
  },
  dateItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  dateInfo: {
    flex: 1,
  },
  dateLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  dateValue: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  progressContainer: {
    paddingLeft: SPACING.xs,
  },
  progressItem: {
    flexDirection: 'row',
    marginBottom: SPACING.md,
  },
  progressLeft: {
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  progressDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  progressLine: {
    width: 2,
    height: 40,
    backgroundColor: COLORS.lightGray,
    marginTop: SPACING.xs,
  },
  progressContent: {
    flex: 1,
  },
  progressTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    marginBottom: SPACING.xs,
  },
  progressDescription: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  progressDate: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.gray,
  },
  documentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGray,
  },
  documentInfo: {
    flex: 1,
    marginLeft: SPACING.sm,
  },
  documentName: {
    fontSize: FONT_SIZES.md,
    fontWeight: '500',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  documentMeta: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  actionButton: {
    flex: 1,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  errorText: {
    fontSize: FONT_SIZES.lg,
    color: COLORS.error,
    marginBottom: SPACING.lg,
  },
});
