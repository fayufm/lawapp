import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { NavigationProps } from '../types';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS } from '../constants';
import { useTheme } from '../contexts/ThemeContext';
import { Commission, LawyerBid, ProgressPayment } from '../types/commission';

export default function LawyerBiddingScreen({ 
  navigation, 
  route 
}: NavigationProps<'LawyerBidding'>) {
  const { commissionId } = route.params;
  const { user } = useAuth();
  const { colors } = useTheme();
  const styles = createStyles(colors);
  
  const [commission, setCommission] = useState<Commission | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  const [bidData, setBidData] = useState({
    quotedPrice: '',
    estimatedDuration: '',
    proposal: '',
    advancePercentage: '50',
    progressPayments: [] as ProgressPayment[],
  });

  useEffect(() => {
    loadCommissionDetail();
  }, [commissionId]);

  const loadCommissionDetail = async () => {
    setLoading(true);
    try {
      // TODO: 实现API调用
      // const data = await commissionService.getCommissionDetail(commissionId);
      
      // 模拟数据
      const mockCommission: Commission = {
        id: commissionId,
        clientId: 'client1',
        title: '合同纠纷咨询',
        description: '我公司与供应商签署的采购合同出现争议，供应商未按约定时间交货，且交付的货物质量不符合合同要求。现需要专业律师协助处理此合同纠纷。',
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
      };
      setCommission(mockCommission);
    } catch (error) {
      Alert.alert('错误', '加载委托详情失败');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setBidData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const addProgressPayment = () => {
    const newPayment: ProgressPayment = {
      milestone: '',
      amount: 0,
      percentage: 0,
      description: '',
    };
    setBidData(prev => ({
      ...prev,
      progressPayments: [...prev.progressPayments, newPayment]
    }));
  };

  const updateProgressPayment = (index: number, field: keyof ProgressPayment, value: string | number) => {
    setBidData(prev => ({
      ...prev,
      progressPayments: prev.progressPayments.map((payment, i) => 
        i === index ? { ...payment, [field]: value } : payment
      )
    }));
  };

  const removeProgressPayment = (index: number) => {
    setBidData(prev => ({
      ...prev,
      progressPayments: prev.progressPayments.filter((_, i) => i !== index)
    }));
  };

  const calculatePaymentSchedule = () => {
    const totalPrice = parseInt(bidData.quotedPrice) || 0;
    const advancePercentage = parseInt(bidData.advancePercentage) || 50;
    const advancePayment = Math.round(totalPrice * advancePercentage / 100);
    
    let progressTotal = 0;
    bidData.progressPayments.forEach(payment => {
      progressTotal += payment.amount;
    });
    
    const finalPayment = totalPrice - advancePayment - progressTotal;
    const finalPercentage = Math.round((finalPayment / totalPrice) * 100);
    
    return {
      advancePayment,
      advancePercentage,
      progressTotal,
      finalPayment,
      finalPercentage,
      totalPrice
    };
  };

  const validateBid = () => {
    if (!bidData.quotedPrice || parseInt(bidData.quotedPrice) <= 0) {
      Alert.alert('错误', '请输入有效的报价金额');
      return false;
    }
    
    if (!bidData.estimatedDuration || parseInt(bidData.estimatedDuration) <= 0) {
      Alert.alert('错误', '请输入预计处理天数');
      return false;
    }
    
    if (!bidData.proposal.trim()) {
      Alert.alert('错误', '请输入服务方案');
      return false;
    }
    
    const quotedPrice = parseInt(bidData.quotedPrice);
    if (commission && (quotedPrice < commission.budget.min || quotedPrice > commission.budget.max)) {
      Alert.alert(
        '提醒',
        `您的报价超出了客户预算范围（¥${commission.budget.min.toLocaleString()} - ¥${commission.budget.max.toLocaleString()}），确定要继续吗？`,
        [
          { text: '取消', style: 'cancel' },
          { text: '继续', onPress: () => submitBid() }
        ]
      );
      return false;
    }
    
    const schedule = calculatePaymentSchedule();
    if (schedule.finalPayment < 0) {
      Alert.alert('错误', '付款计划总额不能超过报价金额');
      return false;
    }
    
    return true;
  };

  const submitBid = async () => {
    if (!validateBid()) return;
    
    setSubmitting(true);
    try {
      const schedule = calculatePaymentSchedule();
      
      const bidPayload = {
        commissionId,
        lawyerId: user?.id,
        quotedPrice: parseInt(bidData.quotedPrice),
        estimatedDuration: parseInt(bidData.estimatedDuration),
        proposal: bidData.proposal,
        paymentSchedule: {
          advancePayment: schedule.advancePayment,
          advancePercentage: schedule.advancePercentage,
          progressPayments: bidData.progressPayments,
          finalPayment: schedule.finalPayment,
          finalPercentage: schedule.finalPercentage,
        }
      };
      
      // TODO: 实现API调用
      // await commissionService.submitBid(bidPayload);
      
      Alert.alert(
        '投标成功',
        '您的投标已提交，请等待客户选择',
        [
          {
            text: '确定',
            onPress: () => navigation.goBack()
          }
        ]
      );
    } catch (error) {
      Alert.alert('错误', '提交投标失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = () => {
    if (validateBid()) {
      submitBid();
    }
  };

  if (loading || !commission) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>加载中...</Text>
      </View>
    );
  }

  const schedule = calculatePaymentSchedule();

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>提交投标</Text>
        <TouchableOpacity
          style={styles.submitButton}
          onPress={handleSubmit}
          disabled={submitting}
        >
          <Text style={styles.submitButtonText}>
            {submitting ? '提交中...' : '提交'}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.commissionSummary}>
          <Text style={styles.summaryTitle}>{commission.title}</Text>
          <Text style={styles.summaryBudget}>
            客户预算：¥{commission.budget.min.toLocaleString()} - ¥{commission.budget.max.toLocaleString()}
          </Text>
          <Text style={styles.summaryDeadline}>
            截止时间：{new Date(commission.deadline).toLocaleDateString()}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>报价信息</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>报价金额 *</Text>
            <View style={styles.priceInputContainer}>
              <TextInput
                style={styles.priceInput}
                placeholder="请输入报价"
                value={bidData.quotedPrice}
                onChangeText={(text) => handleInputChange('quotedPrice', text.replace(/[^0-9]/g, ''))}
                keyboardType="numeric"
              />
              <Text style={styles.currencySymbol}>元</Text>
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>预计处理时间 *</Text>
            <View style={styles.durationInputContainer}>
              <TextInput
                style={styles.durationInput}
                placeholder="预计天数"
                value={bidData.estimatedDuration}
                onChangeText={(text) => handleInputChange('estimatedDuration', text.replace(/[^0-9]/g, ''))}
                keyboardType="numeric"
              />
              <Text style={styles.durationUnit}>天</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>服务方案 *</Text>
          <TextInput
            style={[styles.textInput, styles.textArea]}
            placeholder="请详细描述您的服务方案，包括处理步骤、预期结果等"
            value={bidData.proposal}
            onChangeText={(text) => handleInputChange('proposal', text)}
            multiline
            numberOfLines={6}
            textAlignVertical="top"
            maxLength={500}
          />
          <Text style={styles.charCount}>{bidData.proposal.length}/500</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>付款计划</Text>
          
          <View style={styles.paymentItem}>
            <View style={styles.paymentHeader}>
              <Text style={styles.paymentLabel}>预付款</Text>
              <View style={styles.percentageSelector}>
                <TextInput
                  style={styles.percentageInput}
                  value={bidData.advancePercentage}
                  onChangeText={(text) => handleInputChange('advancePercentage', text.replace(/[^0-9]/g, ''))}
                  keyboardType="numeric"
                  maxLength={2}
                />
                <Text style={styles.percentageSymbol}>%</Text>
              </View>
            </View>
            <Text style={styles.paymentAmount}>
              ¥{schedule.advancePayment.toLocaleString()}
            </Text>
          </View>

          {bidData.progressPayments.map((payment, index) => (
            <View key={index} style={styles.paymentItem}>
              <View style={styles.progressPaymentHeader}>
                <Text style={styles.paymentLabel}>进度款 {index + 1}</Text>
                <TouchableOpacity
                  style={styles.removeButton}
                  onPress={() => removeProgressPayment(index)}
                >
                  <Ionicons name="close-circle" size={20} color={colors.error} />
                </TouchableOpacity>
              </View>
              
              <TextInput
                style={styles.milestoneInput}
                placeholder="里程碑描述"
                value={payment.milestone}
                onChangeText={(text) => updateProgressPayment(index, 'milestone', text)}
              />
              
              <View style={styles.paymentAmountRow}>
                <TextInput
                  style={styles.amountInput}
                  placeholder="金额"
                  value={payment.amount.toString()}
                  onChangeText={(text) => updateProgressPayment(index, 'amount', parseInt(text.replace(/[^0-9]/g, '')) || 0)}
                  keyboardType="numeric"
                />
                <Text style={styles.currencySymbol}>元</Text>
              </View>
            </View>
          ))}

          <TouchableOpacity
            style={styles.addPaymentButton}
            onPress={addProgressPayment}
          >
            <Ionicons name="add-circle-outline" size={20} color={colors.primary} />
            <Text style={styles.addPaymentText}>添加进度款</Text>
          </TouchableOpacity>

          <View style={styles.paymentItem}>
            <Text style={styles.paymentLabel}>尾款</Text>
            <Text style={styles.paymentAmount}>
              ¥{schedule.finalPayment.toLocaleString()} ({schedule.finalPercentage}%)
            </Text>
          </View>

          <View style={styles.paymentSummary}>
            <Text style={styles.summaryText}>
              总计：¥{schedule.totalPrice.toLocaleString()}
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>温馨提示</Text>
          <View style={styles.tipsContainer}>
            <View style={styles.tipItem}>
              <Ionicons name="information-circle" size={16} color={colors.info} />
              <Text style={styles.tipText}>详细的服务方案有助于提高中标率</Text>
            </View>
            <View style={styles.tipItem}>
              <Ionicons name="information-circle" size={16} color={colors.info} />
              <Text style={styles.tipText}>合理的付款计划能增加客户信任</Text>
            </View>
            <View style={styles.tipItem}>
              <Ionicons name="information-circle" size={16} color={colors.info} />
              <Text style={styles.tipText}>平台将收取{(0.07).toFixed(2)}%的交易手续费</Text>
            </View>
          </View>
        </View>

        <View style={styles.bottomSpace} />
      </ScrollView>
    </KeyboardAvoidingView>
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
  submitButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  submitButtonText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: colors.primary,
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
  commissionSummary: {
    backgroundColor: colors.background.primary,
    margin: SPACING.md,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  summaryTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: colors.text.primary,
    marginBottom: SPACING.sm,
  },
  summaryBudget: {
    fontSize: FONT_SIZES.md,
    color: colors.primary,
    fontWeight: '600',
    marginBottom: SPACING.xs,
  },
  summaryDeadline: {
    fontSize: FONT_SIZES.sm,
    color: colors.text.secondary,
  },
  section: {
    backgroundColor: colors.background.primary,
    margin: SPACING.md,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: SPACING.md,
  },
  inputGroup: {
    marginBottom: SPACING.md,
  },
  inputLabel: {
    fontSize: FONT_SIZES.sm,
    color: colors.text.primary,
    fontWeight: '500',
    marginBottom: SPACING.sm,
  },
  priceInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border.light,
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: colors.background.secondary,
  },
  priceInput: {
    flex: 1,
    padding: SPACING.md,
    fontSize: FONT_SIZES.md,
    color: colors.text.primary,
  },
  currencySymbol: {
    paddingRight: SPACING.md,
    fontSize: FONT_SIZES.md,
    color: colors.text.secondary,
  },
  durationInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border.light,
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: colors.background.secondary,
  },
  durationInput: {
    flex: 1,
    padding: SPACING.md,
    fontSize: FONT_SIZES.md,
    color: colors.text.primary,
  },
  durationUnit: {
    paddingRight: SPACING.md,
    fontSize: FONT_SIZES.md,
    color: colors.text.secondary,
  },
  textInput: {
    borderWidth: 1,
    borderColor: colors.border.light,
    borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.md,
    fontSize: FONT_SIZES.md,
    color: colors.text.primary,
    backgroundColor: colors.background.secondary,
  },
  textArea: {
    height: 120,
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: FONT_SIZES.xs,
    color: colors.text.secondary,
    textAlign: 'right',
    marginTop: SPACING.xs,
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
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  paymentLabel: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: colors.text.primary,
  },
  percentageSelector: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  percentageInput: {
    borderWidth: 1,
    borderColor: colors.border.light,
    borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.sm,
    fontSize: FONT_SIZES.sm,
    color: colors.text.primary,
    backgroundColor: colors.background.primary,
    width: 50,
    textAlign: 'center',
  },
  percentageSymbol: {
    fontSize: FONT_SIZES.sm,
    color: colors.text.secondary,
    marginLeft: SPACING.xs,
  },
  paymentAmount: {
    fontSize: FONT_SIZES.md,
    fontWeight: 'bold',
    color: colors.primary,
  },
  progressPaymentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  removeButton: {
    padding: SPACING.xs,
  },
  milestoneInput: {
    borderWidth: 1,
    borderColor: colors.border.light,
    borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.sm,
    fontSize: FONT_SIZES.sm,
    color: colors.text.primary,
    backgroundColor: colors.background.primary,
    marginBottom: SPACING.sm,
  },
  paymentAmountRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  amountInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border.light,
    borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.sm,
    fontSize: FONT_SIZES.sm,
    color: colors.text.primary,
    backgroundColor: colors.background.primary,
  },
  addPaymentButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: BORDER_RADIUS.sm,
    borderStyle: 'dashed',
    marginBottom: SPACING.md,
  },
  addPaymentText: {
    fontSize: FONT_SIZES.sm,
    color: colors.primary,
    marginLeft: SPACING.sm,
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
  tipsContainer: {
    backgroundColor: colors.background.secondary,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.sm,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  tipText: {
    fontSize: FONT_SIZES.sm,
    color: colors.text.secondary,
    marginLeft: SPACING.sm,
    flex: 1,
  },
  bottomSpace: {
    height: SPACING.xl,
  },
});
