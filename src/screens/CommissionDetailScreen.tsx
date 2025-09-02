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
import { NavigationProps } from '../types';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS } from '../constants';
import { useTheme } from '../contexts/ThemeContext';
import { Commission, LawyerBid } from '../types/commission';

export default function CommissionDetailScreen({ 
  navigation, 
  route 
}: NavigationProps<'CommissionDetail'>) {
  const { commissionId } = route.params;
  const { user } = useAuth();
  const { colors } = useTheme();
  const styles = createStyles(colors);
  
  const [commission, setCommission] = useState<Commission | null>(null);
  const [bids, setBids] = useState<LawyerBid[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadCommissionDetail();
  }, [commissionId]);

  const loadCommissionDetail = async () => {
    setLoading(true);
    try {
      // TODO: 实现API调用
      // const commissionData = await commissionService.getCommissionDetail(commissionId);
      // const bidsData = await commissionService.getCommissionBids(commissionId);
      
      // 模拟数据
      const mockCommission: Commission = {
        id: commissionId,
        clientId: 'client1',
        title: '合同纠纷咨询',
        description: '我公司与供应商签署的采购合同出现争议，供应商未按约定时间交货，且交付的货物质量不符合合同要求。现需要专业律师协助处理此合同纠纷，包括但不限于：\n\n1. 分析合同条款的法律效力\n2. 评估我方的违约责任和损失\n3. 制定合理的解决方案\n4. 必要时协助进行法律诉讼\n\n案件涉及金额约50万元，希望有商业合同纠纷处理经验的律师接单。',
        category: 'commercial',
        budget: { min: 5000, max: 10000 },
        deadline: new Date('2025-10-01'),
        status: 'bidding',
        attachments: [
          {
            id: '1',
            fileName: '采购合同.pdf',
            fileType: 'pdf',
            fileUri: '/documents/contract.pdf',
            uploadedAt: new Date('2025-09-01'),
            description: '争议合同原件'
          },
          {
            id: '2',
            fileName: '货物验收单.jpg',
            fileType: 'image',
            fileUri: '/documents/receipt.jpg',
            uploadedAt: new Date('2025-09-01'),
            description: '货物质量问题证据'
          }
        ],
        location: {
          city: '北京市',
          district: '朝阳区'
        },
        urgency: 'medium',
        createdAt: new Date('2025-09-01'),
        updatedAt: new Date('2025-09-02'),
        bidsCount: 3,
      };

      const mockBids: LawyerBid[] = [
        {
          id: '1',
          commissionId: commissionId,
          lawyerId: 'lawyer1',
          lawyerName: '张律师',
          lawyerAvatar: 'https://example.com/avatar1.jpg',
          quotedPrice: 8000,
          estimatedDuration: 15,
          proposal: '我有10年商业合同纠纷处理经验，成功处理过类似案件50余起。针对您的案件，我建议：1. 先进行合同条款详细分析 2. 收集更多证据材料 3. 尝试协商解决 4. 必要时启动诉讼程序。',
          paymentSchedule: {
            advancePayment: 4000,
            advancePercentage: 50,
            progressPayments: [
              {
                milestone: '完成案件分析报告',
                amount: 2000,
                percentage: 25,
                description: '提供详细的法律分析和建议'
              }
            ],
            finalPayment: 2000,
            finalPercentage: 25
          },
          status: 'pending',
          createdAt: new Date('2025-09-02'),
          updatedAt: new Date('2025-09-02'),
        },
        {
          id: '2',
          commissionId: commissionId,
          lawyerId: 'lawyer2',
          lawyerName: '李律师',
          lawyerAvatar: 'https://example.com/avatar2.jpg',
          quotedPrice: 6500,
          estimatedDuration: 12,
          proposal: '专注商业法务8年，对合同纠纷有丰富经验。我的服务包括：合同审查、法律风险评估、谈判策略制定、诉讼代理等。价格合理，服务专业。',
          paymentSchedule: {
            advancePayment: 3250,
            advancePercentage: 50,
            progressPayments: [],
            finalPayment: 3250,
            finalPercentage: 50
          },
          status: 'pending',
          createdAt: new Date('2025-09-02'),
          updatedAt: new Date('2025-09-02'),
        }
      ];

      setCommission(mockCommission);
      setBids(mockBids);
    } catch (error) {
      Alert.alert('错误', '加载委托详情失败');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadCommissionDetail();
    setRefreshing(false);
  };

  const handleAcceptBid = (bidId: string) => {
    Alert.alert(
      '确认接受投标',
      '接受此投标后将生成协议，确定要继续吗？',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '确认',
          onPress: async () => {
            try {
              // TODO: 实现接受投标逻辑
              // const agreementId = await commissionService.acceptBid(bidId);
              
              // 模拟生成协议ID
              const agreementId = `agreement_${bidId}_${Date.now()}`;
              
              Alert.alert(
                '成功',
                '已接受投标，协议已生成',
                [
                  {
                    text: '查看协议',
                    onPress: () => navigation.navigate('CommissionAgreement', { agreementId })
                  }
                ]
              );
            } catch (error) {
              Alert.alert('错误', '操作失败，请重试');
            }
          }
        }
      ]
    );
  };

  const handleSubmitBid = () => {
    navigation.navigate('LawyerBidding', { commissionId });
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

  const getUrgencyText = (urgency: Commission['urgency']) => {
    const urgencyMap = {
      low: '不紧急',
      medium: '一般',
      high: '紧急',
      urgent: '非常紧急'
    };
    return urgencyMap[urgency];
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

  const renderBidCard = (bid: LawyerBid) => (
    <View key={bid.id} style={styles.bidCard}>
      <View style={styles.bidHeader}>
        <View style={styles.lawyerInfo}>
          <View style={styles.lawyerAvatar}>
            <Ionicons name="person" size={24} color={colors.text.secondary} />
          </View>
          <View style={styles.lawyerDetails}>
            <Text style={styles.lawyerName}>{bid.lawyerName}</Text>
            <Text style={styles.bidTime}>
              {new Date(bid.createdAt).toLocaleDateString()} 投标
            </Text>
          </View>
        </View>
        <View style={styles.bidPrice}>
          <Text style={styles.priceText}>¥{bid.quotedPrice.toLocaleString()}</Text>
          <Text style={styles.durationText}>{bid.estimatedDuration}天</Text>
        </View>
      </View>

      <Text style={styles.proposalText}>{bid.proposal}</Text>

      <View style={styles.paymentSchedule}>
        <Text style={styles.scheduleTitle}>付款计划：</Text>
        <Text style={styles.scheduleItem}>
          预付款：¥{bid.paymentSchedule.advancePayment.toLocaleString()} ({bid.paymentSchedule.advancePercentage}%)
        </Text>
        {bid.paymentSchedule.progressPayments.map((payment, index) => (
          <Text key={index} style={styles.scheduleItem}>
            进度款：¥{payment.amount.toLocaleString()} ({payment.percentage}%) - {payment.milestone}
          </Text>
        ))}
        <Text style={styles.scheduleItem}>
          尾款：¥{bid.paymentSchedule.finalPayment.toLocaleString()} ({bid.paymentSchedule.finalPercentage}%)
        </Text>
      </View>

      {user?.userType === 'client' && commission?.status === 'bidding' && (
        <TouchableOpacity
          style={styles.acceptButton}
          onPress={() => handleAcceptBid(bid.id)}
        >
          <Text style={styles.acceptButtonText}>接受投标</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  if (loading || !commission) {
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
        <Text style={styles.headerTitle}>委托详情</Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.commissionCard}>
          <Text style={styles.title}>{commission.title}</Text>
          
          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Ionicons name="pricetag-outline" size={16} color={colors.text.secondary} />
              <Text style={styles.infoText}>{getCategoryText(commission.category)}</Text>
            </View>
            <View style={styles.infoItem}>
              <Ionicons name="location-outline" size={16} color={colors.text.secondary} />
              <Text style={styles.infoText}>
                {commission.location ? `${commission.location.city} ${commission.location.district}` : '不限地区'}
              </Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Ionicons name="cash-outline" size={16} color={colors.text.secondary} />
              <Text style={styles.infoText}>
                ¥{commission.budget.min.toLocaleString()} - ¥{commission.budget.max.toLocaleString()}
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Ionicons name="time-outline" size={16} color={colors.text.secondary} />
              <Text style={styles.infoText}>
                {new Date(commission.deadline).toLocaleDateString()} 截止
              </Text>
            </View>
          </View>

          <View style={styles.urgencyContainer}>
            <View style={[styles.urgencyDot, { backgroundColor: getUrgencyColor(commission.urgency) }]} />
            <Text style={styles.urgencyText}>紧急程度：{getUrgencyText(commission.urgency)}</Text>
          </View>

          <Text style={styles.description}>{commission.description}</Text>

          {commission.attachments.length > 0 && (
            <View style={styles.attachmentsSection}>
              <Text style={styles.sectionTitle}>相关文件：</Text>
              {commission.attachments.map((attachment) => (
                <TouchableOpacity key={attachment.id} style={styles.attachmentItem}>
                  <Ionicons name="document-outline" size={20} color={colors.primary} />
                  <View style={styles.attachmentInfo}>
                    <Text style={styles.attachmentName}>{attachment.fileName}</Text>
                    <Text style={styles.attachmentDesc}>{attachment.description}</Text>
                  </View>
                  <Ionicons name="download-outline" size={20} color={colors.text.secondary} />
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {user?.userType === 'lawyer' && commission.status === 'bidding' && (
          <TouchableOpacity
            style={styles.bidButton}
            onPress={handleSubmitBid}
          >
            <Ionicons name="send" size={20} color={colors.background.primary} />
            <Text style={styles.bidButtonText}>提交投标</Text>
          </TouchableOpacity>
        )}

        {commission.status === 'in_progress' && (
          <TouchableOpacity
            style={styles.progressButton}
            onPress={() => navigation.navigate('CommissionProgress', { commissionId: commission.id })}
          >
            <Ionicons name="trending-up" size={20} color={colors.background.primary} />
            <Text style={styles.progressButtonText}>查看进度</Text>
          </TouchableOpacity>
        )}

        {bids.length > 0 && (
          <View style={styles.bidsSection}>
            <Text style={styles.sectionTitle}>
              投标信息 ({bids.length}个投标)
            </Text>
            {bids.map(renderBidCard)}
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
  commissionCard: {
    backgroundColor: colors.background.primary,
    margin: SPACING.md,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  title: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: colors.text.primary,
    marginBottom: SPACING.md,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  infoText: {
    fontSize: FONT_SIZES.sm,
    color: colors.text.secondary,
    marginLeft: SPACING.xs,
  },
  urgencyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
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
  description: {
    fontSize: FONT_SIZES.md,
    color: colors.text.primary,
    lineHeight: 22,
    marginBottom: SPACING.lg,
  },
  attachmentsSection: {
    marginTop: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: SPACING.md,
  },
  attachmentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.secondary,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.sm,
    marginBottom: SPACING.sm,
  },
  attachmentInfo: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  attachmentName: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '500',
    color: colors.text.primary,
  },
  attachmentDesc: {
    fontSize: FONT_SIZES.xs,
    color: colors.text.secondary,
    marginTop: 2,
  },
  bidButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    margin: SPACING.md,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
  },
  bidButtonText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: colors.background.primary,
    marginLeft: SPACING.sm,
  },
  progressButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.info,
    margin: SPACING.md,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
  },
  progressButtonText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: colors.background.primary,
    marginLeft: SPACING.sm,
  },
  bidsSection: {
    margin: SPACING.md,
  },
  bidCard: {
    backgroundColor: colors.background.primary,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  bidHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  lawyerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  lawyerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.background.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  lawyerDetails: {
    marginLeft: SPACING.md,
  },
  lawyerName: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: colors.text.primary,
  },
  bidTime: {
    fontSize: FONT_SIZES.xs,
    color: colors.text.secondary,
    marginTop: 2,
  },
  bidPrice: {
    alignItems: 'flex-end',
  },
  priceText: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: colors.primary,
  },
  durationText: {
    fontSize: FONT_SIZES.xs,
    color: colors.text.secondary,
  },
  proposalText: {
    fontSize: FONT_SIZES.sm,
    color: colors.text.primary,
    lineHeight: 20,
    marginBottom: SPACING.md,
  },
  paymentSchedule: {
    backgroundColor: colors.background.secondary,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.sm,
    marginBottom: SPACING.md,
  },
  scheduleTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: SPACING.xs,
  },
  scheduleItem: {
    fontSize: FONT_SIZES.xs,
    color: colors.text.secondary,
    marginBottom: 2,
  },
  acceptButton: {
    backgroundColor: colors.success,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.sm,
    alignItems: 'center',
  },
  acceptButtonText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: colors.background.primary,
  },
});
