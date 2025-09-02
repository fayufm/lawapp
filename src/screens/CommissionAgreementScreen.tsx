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
import { CommissionAgreement, PaymentSchedule } from '../types/commission';

export default function CommissionAgreementScreen({ 
  navigation, 
  route 
}: NavigationProps<'CommissionAgreement'>) {
  const { agreementId } = route.params;
  const { user } = useAuth();
  const { colors } = useTheme();
  const styles = createStyles(colors);
  
  const [agreement, setAgreement] = useState<CommissionAgreement | null>(null);
  const [paymentSchedule, setPaymentSchedule] = useState<PaymentSchedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [signing, setSigning] = useState(false);

  useEffect(() => {
    loadAgreementDetail();
  }, [agreementId]);

  const loadAgreementDetail = async () => {
    setLoading(true);
    try {
      // TODO: 实现API调用
      // const agreementData = await commissionService.getAgreement(agreementId);
      // const scheduleData = await commissionService.getPaymentSchedule(agreementId);
      
      // 模拟数据
      const mockAgreement: CommissionAgreement = {
        id: agreementId,
        commissionId: 'comm1',
        clientId: 'client1',
        lawyerId: 'lawyer1',
        bidId: 'bid1',
        totalAmount: 8000,
        paymentSchedule: [],
        terms: `本协议由委托人（甲方）与受托律师（乙方）就法律服务事宜达成如下协议：

一、服务内容
乙方为甲方提供合同纠纷法律咨询服务，包括但不限于：
1. 分析合同条款的法律效力
2. 评估甲方的违约责任和损失
3. 制定合理的解决方案
4. 必要时协助进行法律诉讼

二、服务费用
本次法律服务总费用为人民币8,000元整。

三、付款方式
按照约定的付款计划分期支付。

四、服务期限
自协议签署之日起15个工作日内完成服务。

五、双方权利义务
甲方应如实提供相关材料，配合乙方工作；
乙方应勤勉尽责，保护甲方合法权益。

六、违约责任
任何一方违约应承担相应法律责任。

七、争议解决
因本协议产生的争议，双方应友好协商解决；协商不成的，提交仲裁解决。`,
        specialTerms: '特别约定：如案件涉及诉讼，诉讼费用另计。',
        status: user?.userType === 'client' ? 'pending_client_signature' : 'pending_lawyer_signature',
        createdAt: new Date('2025-09-03'),
        templateId: 'template1',
      };

      const mockSchedule: PaymentSchedule[] = [
        {
          id: 'pay1',
          agreementId: agreementId,
          amount: 4000,
          dueDate: new Date('2025-09-03'),
          type: 'advance',
          description: '预付款（50%）',
          status: 'pending',
        },
        {
          id: 'pay2',
          agreementId: agreementId,
          amount: 2000,
          dueDate: new Date('2025-09-10'),
          type: 'progress',
          description: '进度款 - 完成案件分析报告',
          milestone: '完成案件分析报告',
          status: 'pending',
        },
        {
          id: 'pay3',
          agreementId: agreementId,
          amount: 2000,
          dueDate: new Date('2025-09-18'),
          type: 'final',
          description: '尾款（25%）',
          status: 'pending',
        }
      ];

      setAgreement(mockAgreement);
      setPaymentSchedule(mockSchedule);
    } catch (error) {
      Alert.alert('错误', '加载协议详情失败');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAgreementDetail();
    setRefreshing(false);
  };

  const handleSign = async () => {
    if (!agreement) return;

    Alert.alert(
      '确认签署',
      '签署后协议将生效，确定要继续吗？',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '确认签署',
          onPress: async () => {
            setSigning(true);
            try {
              // TODO: 实现电子签名逻辑
              // const signatureData = await generateElectronicSignature();
              // await commissionService.signAgreement(agreementId, signatureData);
              
              Alert.alert(
                '签署成功',
                '协议已成功签署',
                [
                  {
                    text: '确定',
                    onPress: () => {
                      // 刷新数据或导航到其他页面
                      loadAgreementDetail();
                    }
                  }
                ]
              );
            } catch (error) {
              Alert.alert('错误', '签署失败，请重试');
            } finally {
              setSigning(false);
            }
          }
        }
      ]
    );
  };

  const handlePayment = (paymentId: string) => {
    // TODO: 导航到支付页面
    Alert.alert('提示', '跳转到支付页面');
  };

  const getStatusText = (status: CommissionAgreement['status']) => {
    const statusMap = {
      draft: '草稿',
      pending_client_signature: '等待客户签署',
      pending_lawyer_signature: '等待律师签署',
      signed: '已签署',
      cancelled: '已取消',
    };
    return statusMap[status];
  };

  const getStatusColor = (status: CommissionAgreement['status']) => {
    const colorMap = {
      draft: colors.text.secondary,
      pending_client_signature: colors.warning,
      pending_lawyer_signature: colors.warning,
      signed: colors.success,
      cancelled: colors.error,
    };
    return colorMap[status];
  };

  const getPaymentStatusColor = (status: PaymentSchedule['status']) => {
    const colorMap = {
      pending: colors.warning,
      paid: colors.success,
      overdue: colors.error,
      cancelled: colors.text.secondary,
    };
    return colorMap[status];
  };

  const renderPaymentScheduleItem = (payment: PaymentSchedule) => (
    <View key={payment.id} style={styles.paymentItem}>
      <View style={styles.paymentHeader}>
        <View style={styles.paymentInfo}>
          <Text style={styles.paymentDescription}>{payment.description}</Text>
          <Text style={styles.paymentDueDate}>
            到期日期：{new Date(payment.dueDate).toLocaleDateString()}
          </Text>
        </View>
        <View style={styles.paymentAmount}>
          <Text style={styles.amountText}>¥{payment.amount.toLocaleString()}</Text>
          <View style={[
            styles.statusBadge,
            { backgroundColor: getPaymentStatusColor(payment.status) + '20' }
          ]}>
            <Text style={[
              styles.statusText,
              { color: getPaymentStatusColor(payment.status) }
            ]}>
              {payment.status === 'pending' ? '待支付' :
               payment.status === 'paid' ? '已支付' :
               payment.status === 'overdue' ? '已逾期' : '已取消'}
            </Text>
          </View>
        </View>
      </View>
      
      {payment.milestone && (
        <Text style={styles.milestoneText}>里程碑：{payment.milestone}</Text>
      )}
      
      {payment.status === 'pending' && user?.userType === 'client' && (
        <TouchableOpacity
          style={styles.payButton}
          onPress={() => navigation.navigate('Payment', { paymentScheduleId: payment.id })}
        >
          <Ionicons name="card" size={20} color={colors.background.primary} />
          <Text style={styles.payButtonText}>立即支付</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  if (loading || !agreement) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>加载中...</Text>
      </View>
    );
  }

  const canSign = (
    (user?.userType === 'client' && agreement.status === 'pending_client_signature') ||
    (user?.userType === 'lawyer' && agreement.status === 'pending_lawyer_signature')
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
        <Text style={styles.headerTitle}>委托协议</Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.statusCard}>
          <View style={styles.statusHeader}>
            <Text style={styles.statusTitle}>协议状态</Text>
            <View style={[
              styles.statusBadge,
              { backgroundColor: getStatusColor(agreement.status) + '20' }
            ]}>
              <Text style={[
                styles.statusText,
                { color: getStatusColor(agreement.status) }
              ]}>
                {getStatusText(agreement.status)}
              </Text>
            </View>
          </View>
          
          <View style={styles.agreementInfo}>
            <Text style={styles.infoItem}>
              协议编号：{agreement.id}
            </Text>
            <Text style={styles.infoItem}>
              总金额：¥{agreement.totalAmount.toLocaleString()}
            </Text>
            <Text style={styles.infoItem}>
              创建时间：{new Date(agreement.createdAt).toLocaleDateString()}
            </Text>
            {agreement.signedAt && (
              <Text style={styles.infoItem}>
                签署时间：{new Date(agreement.signedAt).toLocaleDateString()}
              </Text>
            )}
          </View>
        </View>

        <View style={styles.termsCard}>
          <Text style={styles.sectionTitle}>协议条款</Text>
          <ScrollView style={styles.termsContainer} nestedScrollEnabled>
            <Text style={styles.termsText}>{agreement.terms}</Text>
            
            {agreement.specialTerms && (
              <>
                <Text style={styles.specialTermsTitle}>特别约定：</Text>
                <Text style={styles.specialTermsText}>{agreement.specialTerms}</Text>
              </>
            )}
          </ScrollView>
        </View>

        <View style={styles.paymentCard}>
          <Text style={styles.sectionTitle}>付款计划</Text>
          {paymentSchedule.map(renderPaymentScheduleItem)}
          
          <View style={styles.paymentSummary}>
            <Text style={styles.summaryText}>
              总计：¥{agreement.totalAmount.toLocaleString()}
            </Text>
          </View>
        </View>

        {agreement.clientSignature && (
          <View style={styles.signatureCard}>
            <Text style={styles.sectionTitle}>客户签名</Text>
            <Text style={styles.signatureInfo}>
              签署时间：{new Date(agreement.clientSignature.signedAt).toLocaleString()}
            </Text>
          </View>
        )}

        {agreement.lawyerSignature && (
          <View style={styles.signatureCard}>
            <Text style={styles.sectionTitle}>律师签名</Text>
            <Text style={styles.signatureInfo}>
              签署时间：{new Date(agreement.lawyerSignature.signedAt).toLocaleString()}
            </Text>
          </View>
        )}

        {canSign && (
          <TouchableOpacity
            style={styles.signButton}
            onPress={handleSign}
            disabled={signing}
          >
            <Ionicons name="create" size={20} color={colors.background.primary} />
            <Text style={styles.signButtonText}>
              {signing ? '签署中...' : '电子签署'}
            </Text>
          </TouchableOpacity>
        )}

        <View style={styles.bottomSpace} />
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
  statusCard: {
    backgroundColor: colors.background.primary,
    margin: SPACING.md,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  statusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  statusTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: colors.text.primary,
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
  agreementInfo: {
    backgroundColor: colors.background.secondary,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.sm,
  },
  infoItem: {
    fontSize: FONT_SIZES.sm,
    color: colors.text.secondary,
    marginBottom: SPACING.xs,
  },
  termsCard: {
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
    marginBottom: SPACING.md,
  },
  termsContainer: {
    maxHeight: 200,
    backgroundColor: colors.background.secondary,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.sm,
  },
  termsText: {
    fontSize: FONT_SIZES.sm,
    color: colors.text.primary,
    lineHeight: 20,
  },
  specialTermsTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: colors.text.primary,
    marginTop: SPACING.md,
    marginBottom: SPACING.sm,
  },
  specialTermsText: {
    fontSize: FONT_SIZES.sm,
    color: colors.warning,
    lineHeight: 20,
  },
  paymentCard: {
    backgroundColor: colors.background.primary,
    margin: SPACING.md,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  paymentItem: {
    backgroundColor: colors.background.secondary,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.sm,
    marginBottom: SPACING.md,
  },
  paymentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
  },
  paymentInfo: {
    flex: 1,
    marginRight: SPACING.md,
  },
  paymentDescription: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: SPACING.xs,
  },
  paymentDueDate: {
    fontSize: FONT_SIZES.xs,
    color: colors.text.secondary,
  },
  paymentAmount: {
    alignItems: 'flex-end',
  },
  amountText: {
    fontSize: FONT_SIZES.md,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: SPACING.xs,
  },
  milestoneText: {
    fontSize: FONT_SIZES.xs,
    color: colors.text.secondary,
    fontStyle: 'italic',
    marginBottom: SPACING.sm,
  },
  payButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.sm,
    alignSelf: 'flex-start',
  },
  payButtonText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: colors.background.primary,
    marginLeft: SPACING.xs,
  },
  paymentSummary: {
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
    paddingTop: SPACING.md,
    alignItems: 'flex-end',
  },
  summaryText: {
    fontSize: FONT_SIZES.md,
    fontWeight: 'bold',
    color: colors.text.primary,
  },
  signatureCard: {
    backgroundColor: colors.background.primary,
    margin: SPACING.md,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  signatureInfo: {
    fontSize: FONT_SIZES.sm,
    color: colors.text.secondary,
  },
  signButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.success,
    margin: SPACING.md,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
  },
  signButtonText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: colors.background.primary,
    marginLeft: SPACING.sm,
  },
  bottomSpace: {
    height: SPACING.xl,
  },
});
