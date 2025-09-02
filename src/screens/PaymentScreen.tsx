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
import { PaymentSchedule, PaymentRequest, PaymentResult } from '../types/commission';

export default function PaymentScreen({ 
  navigation, 
  route 
}: NavigationProps<'Payment'>) {
  const { paymentScheduleId } = route.params;
  const { user } = useAuth();
  const { colors } = useTheme();
  const styles = createStyles(colors);
  
  const [paymentSchedule, setPaymentSchedule] = useState<PaymentSchedule | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState<'wechat' | 'alipay' | 'bank_transfer'>('wechat');

  useEffect(() => {
    loadPaymentSchedule();
  }, [paymentScheduleId]);

  const loadPaymentSchedule = async () => {
    setLoading(true);
    try {
      // TODO: 实现API调用
      // const data = await paymentService.getPaymentSchedule(paymentScheduleId);
      
      // 模拟数据
      const mockPayment: PaymentSchedule = {
        id: paymentScheduleId,
        agreementId: 'agreement1',
        amount: 4000,
        dueDate: new Date('2025-09-03'),
        type: 'advance',
        description: '预付款（50%）',
        status: 'pending',
      };
      
      setPaymentSchedule(mockPayment);
    } catch (error) {
      Alert.alert('错误', '加载支付信息失败');
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async () => {
    if (!paymentSchedule) return;

    setProcessing(true);
    try {
      const paymentRequest: PaymentRequest = {
        paymentScheduleId: paymentSchedule.id,
        amount: paymentSchedule.amount,
        paymentMethod: selectedMethod,
      };

      // TODO: 实现支付逻辑
      // const result = await paymentService.processPayment(paymentRequest);
      
      // 模拟支付结果
      const result: PaymentResult = {
        success: true,
        transactionId: `txn_${Date.now()}`,
      };

      if (result.success) {
        Alert.alert(
          '支付成功',
          `交易号：${result.transactionId}`,
          [
            {
              text: '确定',
              onPress: () => navigation.goBack()
            }
          ]
        );
      } else {
        Alert.alert('支付失败', result.errorMessage || '支付过程中发生错误');
      }
    } catch (error) {
      Alert.alert('错误', '支付失败，请重试');
    } finally {
      setProcessing(false);
    }
  };

  const getPaymentMethodIcon = (method: string): any => {
    const iconMap = {
      wechat: 'logo-wechat' as const,
      alipay: 'card' as const,
      bank_transfer: 'card-outline' as const,
    };
    return iconMap[method as keyof typeof iconMap] || 'card';
  };

  const getPaymentMethodName = (method: string) => {
    const nameMap = {
      wechat: '微信支付',
      alipay: '支付宝',
      bank_transfer: '银行转账',
    };
    return nameMap[method as keyof typeof nameMap] || method;
  };

  if (loading || !paymentSchedule) {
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
        <Text style={styles.headerTitle}>支付</Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.paymentCard}>
          <Text style={styles.sectionTitle}>支付信息</Text>
          
          <View style={styles.paymentInfo}>
            <Text style={styles.paymentDescription}>{paymentSchedule.description}</Text>
            <Text style={styles.paymentAmount}>¥{paymentSchedule.amount.toLocaleString()}</Text>
            <Text style={styles.paymentDueDate}>
              到期日期：{new Date(paymentSchedule.dueDate).toLocaleDateString()}
            </Text>
          </View>
        </View>

        <View style={styles.methodCard}>
          <Text style={styles.sectionTitle}>支付方式</Text>
          
          {(['wechat', 'alipay', 'bank_transfer'] as const).map(method => (
            <TouchableOpacity
              key={method}
              style={[
                styles.methodItem,
                selectedMethod === method && styles.methodItemSelected
              ]}
              onPress={() => setSelectedMethod(method)}
            >
              <Ionicons 
                name={getPaymentMethodIcon(method)} 
                size={24} 
                color={selectedMethod === method ? colors.primary : colors.text.secondary} 
              />
              <Text style={[
                styles.methodText,
                selectedMethod === method && styles.methodTextSelected
              ]}>
                {getPaymentMethodName(method)}
              </Text>
              <View style={[
                styles.radioButton,
                selectedMethod === method && styles.radioButtonSelected
              ]}>
                {selectedMethod === method && (
                  <View style={styles.radioButtonInner} />
                )}
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.feeCard}>
          <Text style={styles.sectionTitle}>费用明细</Text>
          
          <View style={styles.feeItem}>
            <Text style={styles.feeLabel}>服务费用</Text>
            <Text style={styles.feeAmount}>¥{paymentSchedule.amount.toLocaleString()}</Text>
          </View>
          
          <View style={styles.feeItem}>
            <Text style={styles.feeLabel}>平台手续费 (0.07%)</Text>
            <Text style={styles.feeAmount}>
              ¥{Math.round(paymentSchedule.amount * 0.0007).toLocaleString()}
            </Text>
          </View>
          
          <View style={styles.feeDivider} />
          
          <View style={styles.feeItem}>
            <Text style={styles.feeLabelTotal}>实付金额</Text>
            <Text style={styles.feeAmountTotal}>
              ¥{(paymentSchedule.amount + Math.round(paymentSchedule.amount * 0.0007)).toLocaleString()}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.payButton, processing && styles.payButtonDisabled]}
          onPress={handlePayment}
          disabled={processing}
        >
          <Ionicons 
            name="card" 
            size={20} 
            color={colors.background.primary} 
          />
          <Text style={styles.payButtonText}>
            {processing ? '支付中...' : `确认支付 ¥${(paymentSchedule.amount + Math.round(paymentSchedule.amount * 0.0007)).toLocaleString()}`}
          </Text>
        </TouchableOpacity>

        <View style={styles.securityNote}>
          <Ionicons name="shield-checkmark" size={16} color={colors.success} />
          <Text style={styles.securityText}>
            您的支付信息将通过SSL加密传输，确保交易安全
          </Text>
        </View>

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
  paymentCard: {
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
  paymentInfo: {
    backgroundColor: colors.background.secondary,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.sm,
  },
  paymentDescription: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: SPACING.sm,
  },
  paymentAmount: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: SPACING.sm,
  },
  paymentDueDate: {
    fontSize: FONT_SIZES.sm,
    color: colors.text.secondary,
  },
  methodCard: {
    backgroundColor: colors.background.primary,
    margin: SPACING.md,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  methodItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 1,
    borderColor: colors.border.light,
    marginBottom: SPACING.sm,
    backgroundColor: colors.background.secondary,
  },
  methodItemSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary + '10',
  },
  methodText: {
    flex: 1,
    fontSize: FONT_SIZES.md,
    color: colors.text.secondary,
    marginLeft: SPACING.md,
  },
  methodTextSelected: {
    color: colors.primary,
    fontWeight: '600',
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.border.light,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioButtonSelected: {
    borderColor: colors.primary,
  },
  radioButtonInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primary,
  },
  feeCard: {
    backgroundColor: colors.background.primary,
    margin: SPACING.md,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  feeItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  feeLabel: {
    fontSize: FONT_SIZES.sm,
    color: colors.text.secondary,
  },
  feeAmount: {
    fontSize: FONT_SIZES.sm,
    color: colors.text.primary,
  },
  feeDivider: {
    height: 1,
    backgroundColor: colors.border.light,
    marginVertical: SPACING.md,
  },
  feeLabelTotal: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: colors.text.primary,
  },
  feeAmountTotal: {
    fontSize: FONT_SIZES.md,
    fontWeight: 'bold',
    color: colors.primary,
  },
  payButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    margin: SPACING.md,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
  },
  payButtonDisabled: {
    backgroundColor: colors.text.secondary,
  },
  payButtonText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: colors.background.primary,
    marginLeft: SPACING.sm,
  },
  securityNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    margin: SPACING.md,
    padding: SPACING.md,
    backgroundColor: colors.success + '10',
    borderRadius: BORDER_RADIUS.sm,
  },
  securityText: {
    fontSize: FONT_SIZES.sm,
    color: colors.success,
    marginLeft: SPACING.sm,
  },
  bottomSpace: {
    height: SPACING.xl,
  },
});
