import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
  TextInput,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { NavigationProps } from '../types';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS } from '../constants';
import { useTheme } from '../contexts/ThemeContext';
import { ProgressTracker, Milestone, MilestoneDocument } from '../types/commission';

export default function CommissionProgressScreen({ 
  navigation, 
  route 
}: NavigationProps<'CommissionProgress'>) {
  const { commissionId } = route.params;
  const { user } = useAuth();
  const { colors } = useTheme();
  const styles = createStyles(colors);
  
  const [progressTracker, setProgressTracker] = useState<ProgressTracker | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [selectedMilestone, setSelectedMilestone] = useState<Milestone | null>(null);
  const [updateNotes, setUpdateNotes] = useState('');

  useEffect(() => {
    loadProgressData();
  }, [commissionId]);

  const loadProgressData = async () => {
    setLoading(true);
    try {
      // TODO: 实现API调用
      // const data = await commissionService.getProgressTracker(commissionId);
      
      // 模拟数据
      const mockProgress: ProgressTracker = {
        id: 'progress1',
        commissionId: commissionId,
        agreementId: 'agreement1',
        currentStage: '案件分析阶段',
        completionPercentage: 35,
        updatedBy: user?.userType === 'lawyer' ? user.id : 'lawyer1',
        updatedAt: new Date('2025-09-03'),
        estimatedCompletion: new Date('2025-09-18'),
        milestones: [
          {
            id: 'milestone1',
            title: '资料收集',
            description: '收集和整理相关法律文件、合同等资料',
            dueDate: new Date('2025-09-05'),
            status: 'completed',
            completedAt: new Date('2025-09-04'),
            documents: [
              {
                id: 'doc1',
                fileName: '合同原件.pdf',
                fileType: 'pdf',
                fileUri: '/documents/contract.pdf',
                uploadedAt: new Date('2025-09-04'),
                uploadedBy: 'client1',
                description: '争议合同原件'
              }
            ],
            notes: '已收集到所有必要的法律文件',
            paymentTriggered: false,
          },
          {
            id: 'milestone2',
            title: '案件分析',
            description: '深入分析案件事实，研究相关法律条文',
            dueDate: new Date('2025-09-10'),
            status: 'in_progress',
            documents: [],
            notes: '正在进行详细的法律分析',
            paymentTriggered: false,
          },
          {
            id: 'milestone3',
            title: '法律意见书',
            description: '出具详细的法律意见书和解决方案',
            dueDate: new Date('2025-09-15'),
            status: 'pending',
            documents: [],
            paymentTriggered: true,
          },
          {
            id: 'milestone4',
            title: '协商谈判',
            description: '代表客户进行协商谈判',
            dueDate: new Date('2025-09-18'),
            status: 'pending',
            documents: [],
            paymentTriggered: false,
          }
        ]
      };
      
      setProgressTracker(mockProgress);
    } catch (error) {
      Alert.alert('错误', '加载进度信息失败');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadProgressData();
    setRefreshing(false);
  };

  const handleUpdateMilestone = (milestone: Milestone) => {
    setSelectedMilestone(milestone);
    setUpdateNotes(milestone.notes || '');
    setShowUpdateModal(true);
  };

  const submitMilestoneUpdate = async () => {
    if (!selectedMilestone) return;

    try {
      // TODO: 实现API调用
      // await commissionService.updateMilestone(selectedMilestone.id, {
      //   status: 'completed',
      //   notes: updateNotes,
      //   completedAt: new Date()
      // });

      Alert.alert('成功', '里程碑状态已更新');
      setShowUpdateModal(false);
      setSelectedMilestone(null);
      setUpdateNotes('');
      loadProgressData();
    } catch (error) {
      Alert.alert('错误', '更新失败，请重试');
    }
  };

  const getMilestoneStatusIcon = (status: Milestone['status']): keyof typeof Ionicons.glyphMap => {
    const iconMap: Record<Milestone['status'], keyof typeof Ionicons.glyphMap> = {
      pending: 'ellipse-outline',
      in_progress: 'play-circle',
      completed: 'checkmark-circle',
      delayed: 'warning',
      cancelled: 'close-circle',
    };
    return iconMap[status];
  };

  const getMilestoneStatusColor = (status: Milestone['status']) => {
    const colorMap = {
      pending: colors.text.secondary,
      in_progress: colors.primary,
      completed: colors.success,
      delayed: colors.warning,
      cancelled: colors.error,
    };
    return colorMap[status];
  };

  const renderMilestone = (milestone: Milestone, index: number) => {
    const isLast = index === (progressTracker?.milestones.length || 0) - 1;
    const canUpdate = user?.userType === 'lawyer' && milestone.status !== 'completed';

    return (
      <View key={milestone.id} style={styles.milestoneContainer}>
        <View style={styles.timelineContainer}>
          <View style={styles.timelineNode}>
            <Ionicons 
              name={getMilestoneStatusIcon(milestone.status)} 
              size={24} 
              color={getMilestoneStatusColor(milestone.status)} 
            />
          </View>
          {!isLast && <View style={styles.timelineLine} />}
        </View>
        
        <View style={styles.milestoneContent}>
          <View style={styles.milestoneHeader}>
            <Text style={styles.milestoneTitle}>{milestone.title}</Text>
            <Text style={styles.milestoneDueDate}>
              {new Date(milestone.dueDate).toLocaleDateString()}
            </Text>
          </View>
          
          <Text style={styles.milestoneDescription}>{milestone.description}</Text>
          
          {milestone.status === 'completed' && milestone.completedAt && (
            <Text style={styles.completedDate}>
              完成时间：{new Date(milestone.completedAt).toLocaleDateString()}
            </Text>
          )}
          
          {milestone.notes && (
            <View style={styles.notesContainer}>
              <Text style={styles.notesLabel}>备注：</Text>
              <Text style={styles.notesText}>{milestone.notes}</Text>
            </View>
          )}
          
          {milestone.documents.length > 0 && (
            <View style={styles.documentsContainer}>
              <Text style={styles.documentsLabel}>相关文件：</Text>
              {milestone.documents.map(doc => (
                <TouchableOpacity key={doc.id} style={styles.documentItem}>
                  <Ionicons name="document-outline" size={16} color={colors.primary} />
                  <Text style={styles.documentName}>{doc.fileName}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
          
          {milestone.paymentTriggered && (
            <View style={styles.paymentTrigger}>
              <Ionicons name="card" size={16} color={colors.warning} />
              <Text style={styles.paymentTriggerText}>完成后触发付款</Text>
            </View>
          )}
          
          {canUpdate && (
            <TouchableOpacity
              style={styles.updateButton}
              onPress={() => handleUpdateMilestone(milestone)}
            >
              <Ionicons name="create-outline" size={16} color={colors.primary} />
              <Text style={styles.updateButtonText}>更新状态</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  if (loading || !progressTracker) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>加载中...</Text>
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
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>进度跟踪</Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressTitle}>整体进度</Text>
            <Text style={styles.progressPercentage}>
              {progressTracker.completionPercentage}%
            </Text>
          </View>
          
          <View style={styles.progressBarContainer}>
            <View style={styles.progressBarBackground}>
              <View 
                style={[
                  styles.progressBarFill, 
                  { width: `${progressTracker.completionPercentage}%` }
                ]} 
              />
            </View>
          </View>
          
          <View style={styles.progressInfo}>
            <Text style={styles.currentStage}>
              当前阶段：{progressTracker.currentStage}
            </Text>
            <Text style={styles.estimatedCompletion}>
              预计完成：{new Date(progressTracker.estimatedCompletion).toLocaleDateString()}
            </Text>
          </View>
        </View>

        <View style={styles.milestonesCard}>
          <Text style={styles.sectionTitle}>里程碑进度</Text>
          <View style={styles.milestonesContainer}>
            {progressTracker.milestones.map((milestone, index) => 
              renderMilestone(milestone, index)
            )}
          </View>
        </View>

        <View style={styles.bottomSpace} />
      </ScrollView>

      {/* 更新里程碑模态框 */}
      <Modal
        visible={showUpdateModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowUpdateModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>更新里程碑</Text>
              <TouchableOpacity
                style={styles.modalCloseButton}
                onPress={() => setShowUpdateModal(false)}
              >
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            
            {selectedMilestone && (
              <>
                <Text style={styles.modalMilestoneTitle}>
                  {selectedMilestone.title}
                </Text>
                
                <Text style={styles.modalLabel}>更新备注：</Text>
                <TextInput
                  style={styles.modalTextInput}
                  placeholder="请输入进度更新说明..."
                  value={updateNotes}
                  onChangeText={setUpdateNotes}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />
                
                <View style={styles.modalButtons}>
                  <TouchableOpacity
                    style={styles.modalCancelButton}
                    onPress={() => setShowUpdateModal(false)}
                  >
                    <Text style={styles.modalCancelText}>取消</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={styles.modalConfirmButton}
                    onPress={submitMilestoneUpdate}
                  >
                    <Text style={styles.modalConfirmText}>确认更新</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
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
  content: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background.secondary,
  },
  loadingText: {
    fontSize: FONT_SIZES.md,
    color: colors.text.secondary,
  },
  progressCard: {
    backgroundColor: colors.background.primary,
    margin: SPACING.md,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  progressTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: colors.text.primary,
  },
  progressPercentage: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: colors.primary,
  },
  progressBarContainer: {
    marginBottom: SPACING.md,
  },
  progressBarBackground: {
    height: 8,
    backgroundColor: colors.background.secondary,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 4,
  },
  progressInfo: {
    backgroundColor: colors.background.secondary,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.sm,
  },
  currentStage: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: SPACING.xs,
  },
  estimatedCompletion: {
    fontSize: FONT_SIZES.sm,
    color: colors.text.secondary,
  },
  milestonesCard: {
    backgroundColor: colors.background.primary,
    margin: SPACING.md,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: SPACING.lg,
  },
  milestonesContainer: {
    paddingLeft: SPACING.sm,
  },
  milestoneContainer: {
    flexDirection: 'row',
    marginBottom: SPACING.lg,
  },
  timelineContainer: {
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  timelineNode: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background.secondary,
    borderRadius: 16,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: colors.border.light,
    marginTop: SPACING.sm,
  },
  milestoneContent: {
    flex: 1,
    backgroundColor: colors.background.secondary,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.sm,
  },
  milestoneHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  milestoneTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: colors.text.primary,
    flex: 1,
  },
  milestoneDueDate: {
    fontSize: FONT_SIZES.xs,
    color: colors.text.secondary,
  },
  milestoneDescription: {
    fontSize: FONT_SIZES.sm,
    color: colors.text.secondary,
    lineHeight: 20,
    marginBottom: SPACING.sm,
  },
  completedDate: {
    fontSize: FONT_SIZES.xs,
    color: colors.success,
    marginBottom: SPACING.sm,
  },
  notesContainer: {
    marginBottom: SPACING.sm,
  },
  notesLabel: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: SPACING.xs,
  },
  notesText: {
    fontSize: FONT_SIZES.xs,
    color: colors.text.secondary,
    fontStyle: 'italic',
  },
  documentsContainer: {
    marginBottom: SPACING.sm,
  },
  documentsLabel: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: SPACING.xs,
  },
  documentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.xs,
  },
  documentName: {
    fontSize: FONT_SIZES.xs,
    color: colors.primary,
    marginLeft: SPACING.xs,
  },
  paymentTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.warning + '20',
    padding: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
    marginBottom: SPACING.sm,
  },
  paymentTriggerText: {
    fontSize: FONT_SIZES.xs,
    color: colors.warning,
    marginLeft: SPACING.xs,
  },
  updateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: BORDER_RADIUS.sm,
  },
  updateButtonText: {
    fontSize: FONT_SIZES.xs,
    color: colors.primary,
    marginLeft: SPACING.xs,
  },
  bottomSpace: {
    height: SPACING.xl,
  },
  // 模态框样式
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: colors.background.primary,
    margin: SPACING.lg,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    width: '90%',
    maxWidth: 400,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  modalTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: colors.text.primary,
  },
  modalCloseButton: {
    padding: SPACING.xs,
  },
  modalMilestoneTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: SPACING.md,
  },
  modalLabel: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '500',
    color: colors.text.primary,
    marginBottom: SPACING.sm,
  },
  modalTextInput: {
    borderWidth: 1,
    borderColor: colors.border.light,
    borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.md,
    fontSize: FONT_SIZES.sm,
    color: colors.text.primary,
    backgroundColor: colors.background.secondary,
    height: 100,
    textAlignVertical: 'top',
    marginBottom: SPACING.lg,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modalCancelButton: {
    flex: 1,
    paddingVertical: SPACING.md,
    marginRight: SPACING.sm,
    borderWidth: 1,
    borderColor: colors.border.light,
    borderRadius: BORDER_RADIUS.sm,
    alignItems: 'center',
  },
  modalCancelText: {
    fontSize: FONT_SIZES.md,
    color: colors.text.secondary,
  },
  modalConfirmButton: {
    flex: 1,
    paddingVertical: SPACING.md,
    marginLeft: SPACING.sm,
    backgroundColor: colors.primary,
    borderRadius: BORDER_RADIUS.sm,
    alignItems: 'center',
  },
  modalConfirmText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: colors.background.primary,
  },
});
