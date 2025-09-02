import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  RefreshControl,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS } from '../constants';
import { NavigationProps } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { formatTime } from '../utils';

interface ConsultationMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderType: 'client' | 'lawyer';
  content: string;
  timestamp: Date;
  type: 'text' | 'image' | 'document';
  attachmentUrl?: string;
}

interface ConsultationDetail {
  id: string;
  title: string;
  description: string;
  category: string;
  status: 'pending' | 'active' | 'completed' | 'cancelled';
  priority: 'low' | 'normal' | 'high';
  clientId: string;
  clientName: string;
  clientPhone: string;
  lawyerId?: string;
  lawyerName?: string;
  lawyerPhone?: string;
  createdAt: Date;
  updatedAt: Date;
  budget: {
    min: number;
    max: number;
  };
  location?: string;
  urgency: 'low' | 'normal' | 'urgent';
  appointmentTime?: Date;
  consultationType: 'online' | 'offline' | 'phone';
  messages: ConsultationMessage[];
  totalFee?: number;
  paidAmount?: number;
  nextAction?: string;
  estimatedDuration?: number; // 预计咨询时长(分钟)
}

export default function ConsultationDetailScreen({ navigation, route }: NavigationProps<'ConsultationDetail'>) {
  const { consultationId } = route.params;
  const { user } = useAuth();
  const { showToast } = useToast();
  const [consultationDetail, setConsultationDetail] = useState<ConsultationDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updating, setUpdating] = useState(false);

  // 模拟咨询详情数据
  const MOCK_CONSULTATION_DETAIL: ConsultationDetail = {
    id: consultationId,
    title: '房屋买卖合同咨询',
    description: '需要咨询房屋买卖合同中的相关条款，特别是关于违约责任和交房时间的规定。',
    category: '房产纠纷',
    status: 'active',
    priority: 'high',
    clientId: 'client1',
    clientName: '李先生',
    clientPhone: '138****8888',
    lawyerId: '1',
    lawyerName: '张律师',
    lawyerPhone: '139****9999',
    createdAt: new Date('2024-01-15T10:00:00'),
    updatedAt: new Date('2024-01-20T15:30:00'),
    budget: { min: 500, max: 1000 },
    location: '北京市朝阳区',
    urgency: 'urgent',
    appointmentTime: new Date('2024-01-25T14:00:00'),
    consultationType: 'online',
    totalFee: 800,
    paidAmount: 800,
    nextAction: '等待律师回复',
    estimatedDuration: 60,
    messages: [
      {
        id: '1',
        senderId: 'client1',
        senderName: '李先生',
        senderType: 'client',
        content: '您好，我想咨询一下房屋买卖合同的问题。',
        timestamp: new Date('2024-01-15T10:05:00'),
        type: 'text'
      },
      {
        id: '2',
        senderId: '1',
        senderName: '张律师',
        senderType: 'lawyer',
        content: '您好，请详细描述一下您遇到的具体问题。',
        timestamp: new Date('2024-01-15T10:10:00'),
        type: 'text'
      },
      {
        id: '3',
        senderId: 'client1',
        senderName: '李先生',
        senderType: 'client',
        content: '合同中约定的交房时间是12月31日，但是现在已经过了期限，开发商还没有交房。',
        timestamp: new Date('2024-01-15T10:15:00'),
        type: 'text'
      },
      {
        id: '4',
        senderId: '1',
        senderName: '张律师',
        senderType: 'lawyer',
        content: '根据您的描述，开发商已经构成违约。建议您先与开发商协商，如果协商不成可以考虑诉讼。',
        timestamp: new Date('2024-01-15T10:25:00'),
        type: 'text'
      }
    ]
  };

  useEffect(() => {
    loadConsultationDetail();
  }, []);

  const loadConsultationDetail = async () => {
    try {
      setLoading(true);
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1000));
      setConsultationDetail(MOCK_CONSULTATION_DETAIL);
    } catch (error) {
      showToast('加载咨询详情失败', 'error');
      console.error('Load consultation detail error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadConsultationDetail();
    setRefreshing(false);
  };

  const handleUpdateStatus = async (newStatus: string) => {
    if (!consultationDetail) return;

    try {
      setUpdating(true);
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setConsultationDetail(prev => prev ? { 
        ...prev, 
        status: newStatus as any, 
        updatedAt: new Date() 
      } : null);
      showToast('状态更新成功', 'success');
    } catch (error) {
      showToast('状态更新失败', 'error');
      console.error('Update status error:', error);
    } finally {
      setUpdating(false);
    }
  };

  const handleStartChat = () => {
    if (consultationDetail?.lawyerId) {
      navigation.navigate('ChatDetail', {
        chatId: `consultation_${consultationDetail.id}`,
        chatName: consultationDetail.lawyerName || '律师',
        lawyerId: consultationDetail.lawyerId
      });
    }
  };

  const handleCall = (phoneNumber: string) => {
    const url = `tel:${phoneNumber}`;
    Linking.canOpenURL(url).then(supported => {
      if (supported) {
        Linking.openURL(url);
      } else {
        Alert.alert('错误', '无法拨打电话');
      }
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return COLORS.warning;
      case 'active': return COLORS.info;
      case 'completed': return COLORS.success;
      case 'cancelled': return COLORS.error;
      default: return COLORS.gray;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return '待处理';
      case 'active': return '进行中';
      case 'completed': return '已完成';
      case 'cancelled': return '已取消';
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

  const getUrgencyText = (urgency: string) => {
    switch (urgency) {
      case 'urgent': return '紧急';
      case 'normal': return '一般';
      case 'low': return '不急';
      default: return '未知';
    }
  };

  const getConsultationTypeText = (type: string) => {
    switch (type) {
      case 'online': return '在线咨询';
      case 'offline': return '面对面咨询';
      case 'phone': return '电话咨询';
      default: return '未知';
    }
  };

  const renderMessage = (message: ConsultationMessage, index: number) => {
    const isFromCurrentUser = message.senderId === user?.id;
    
    return (
      <View key={message.id} style={[
        styles.messageContainer,
        isFromCurrentUser ? styles.messageRight : styles.messageLeft
      ]}>
        <View style={[
          styles.messageBubble,
          isFromCurrentUser ? styles.messageBubbleRight : styles.messageBubbleLeft
        ]}>
          <Text style={styles.messageSender}>{message.senderName}</Text>
          <Text style={[
            styles.messageText,
            isFromCurrentUser ? styles.messageTextRight : styles.messageTextLeft
          ]}>
            {message.content}
          </Text>
          <Text style={styles.messageTime}>
            {formatTime(message.timestamp)}
          </Text>
        </View>
      </View>
    );
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!consultationDetail) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>咨询详情加载失败</Text>
        <Button title="重试" onPress={loadConsultationDetail} />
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
        <Text style={styles.headerTitle}>咨询详情</Text>
        <TouchableOpacity
          onPress={handleStartChat}
          style={styles.chatButton}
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
            <Text style={styles.consultationTitle}>{consultationDetail.title}</Text>
            <View style={styles.badges}>
              <View style={[styles.badge, { backgroundColor: getStatusColor(consultationDetail.status) }]}>
                <Text style={styles.badgeText}>{getStatusText(consultationDetail.status)}</Text>
              </View>
              <View style={[styles.badge, { backgroundColor: getPriorityColor(consultationDetail.priority) }]}>
                <Text style={styles.badgeText}>
                  {getUrgencyText(consultationDetail.urgency)}
                </Text>
              </View>
            </View>
          </View>
          
          <Text style={styles.consultationDescription}>{consultationDetail.description}</Text>
          
          <View style={styles.infoGrid}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>咨询类型</Text>
              <Text style={styles.infoValue}>{getConsultationTypeText(consultationDetail.consultationType)}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>案件类型</Text>
              <Text style={styles.infoValue}>{consultationDetail.category}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>预算范围</Text>
              <Text style={styles.infoValue}>¥{consultationDetail.budget.min}-{consultationDetail.budget.max}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>创建时间</Text>
              <Text style={styles.infoValue}>{consultationDetail.createdAt.toLocaleDateString()}</Text>
            </View>
          </View>
        </Card>

        {/* 参与人员 */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>参与人员</Text>
          
          {/* 客户信息 */}
          <View style={styles.participantItem}>
            <View style={styles.participantInfo}>
              <Ionicons name="person-outline" size={20} color={COLORS.primary} />
              <View style={styles.participantDetails}>
                <Text style={styles.participantName}>{consultationDetail.clientName}</Text>
                <Text style={styles.participantRole}>客户</Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={() => handleCall(consultationDetail.clientPhone)}
              style={styles.callButton}
            >
              <Ionicons name="call-outline" size={20} color={COLORS.primary} />
            </TouchableOpacity>
          </View>

          {/* 律师信息 */}
          {consultationDetail.lawyerName && (
            <View style={styles.participantItem}>
              <View style={styles.participantInfo}>
                <Ionicons name="briefcase-outline" size={20} color={COLORS.success} />
                <View style={styles.participantDetails}>
                  <Text style={styles.participantName}>{consultationDetail.lawyerName}</Text>
                  <Text style={styles.participantRole}>负责律师</Text>
                </View>
              </View>
              <TouchableOpacity
                onPress={() => handleCall(consultationDetail.lawyerPhone!)}
                style={styles.callButton}
              >
                <Ionicons name="call-outline" size={20} color={COLORS.primary} />
              </TouchableOpacity>
            </View>
          )}
        </Card>

        {/* 预约信息 */}
        {consultationDetail.appointmentTime && (
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>预约信息</Text>
            <View style={styles.appointmentInfo}>
              <View style={styles.appointmentItem}>
                <Ionicons name="calendar-outline" size={20} color={COLORS.primary} />
                <View style={styles.appointmentDetails}>
                  <Text style={styles.appointmentLabel}>预约时间</Text>
                  <Text style={styles.appointmentValue}>
                    {consultationDetail.appointmentTime.toLocaleString('zh-CN')}
                  </Text>
                </View>
              </View>
              
              {consultationDetail.estimatedDuration && (
                <View style={styles.appointmentItem}>
                  <Ionicons name="time-outline" size={20} color={COLORS.warning} />
                  <View style={styles.appointmentDetails}>
                    <Text style={styles.appointmentLabel}>预计时长</Text>
                    <Text style={styles.appointmentValue}>
                      {consultationDetail.estimatedDuration}分钟
                    </Text>
                  </View>
                </View>
              )}
            </View>
          </Card>
        )}

        {/* 费用信息 */}
        {consultationDetail.totalFee && (
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>费用信息</Text>
            <View style={styles.feeInfo}>
              <View style={styles.feeItem}>
                <Text style={styles.feeLabel}>咨询费用</Text>
                <Text style={styles.feeValue}>¥{consultationDetail.totalFee}</Text>
              </View>
              <View style={styles.feeItem}>
                <Text style={styles.feeLabel}>已支付</Text>
                <Text style={[styles.feeValue, { color: COLORS.success }]}>
                  ¥{consultationDetail.paidAmount}
                </Text>
              </View>
              <View style={styles.feeItem}>
                <Text style={styles.feeLabel}>待支付</Text>
                <Text style={[styles.feeValue, { color: COLORS.error }]}>
                  ¥{(consultationDetail.totalFee || 0) - (consultationDetail.paidAmount || 0)}
                </Text>
              </View>
            </View>
          </Card>
        )}

        {/* 沟通记录 */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>沟通记录</Text>
          <View style={styles.messagesContainer}>
            {consultationDetail.messages.map((message, index) => 
              renderMessage(message, index)
            )}
          </View>
        </Card>

        {/* 操作按钮 */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>操作</Text>
          <View style={styles.actionButtons}>
            <Button
              title="开始聊天"
              onPress={handleStartChat}
              style={styles.actionButton}
            />
            {user?.userType === 'lawyer' && (
              <Button
                title="更新状态"
                onPress={() => Alert.alert('更新状态', '状态更新功能开发中...')}
                variant="outline"
                style={styles.actionButton}
              />
            )}
          </View>
        </Card>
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
  chatButton: {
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
  consultationTitle: {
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
  consultationDescription: {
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
  participantItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGray,
  },
  participantInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  participantDetails: {
    marginLeft: SPACING.sm,
    flex: 1,
  },
  participantName: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  participantRole: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  callButton: {
    padding: SPACING.sm,
  },
  appointmentInfo: {
    gap: SPACING.md,
  },
  appointmentItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  appointmentDetails: {
    marginLeft: SPACING.sm,
    flex: 1,
  },
  appointmentLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  appointmentValue: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  feeInfo: {
    gap: SPACING.sm,
  },
  feeItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.xs,
  },
  feeLabel: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
  },
  feeValue: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  messagesContainer: {
    gap: SPACING.sm,
  },
  messageContainer: {
    marginVertical: SPACING.xs,
  },
  messageLeft: {
    alignItems: 'flex-start',
  },
  messageRight: {
    alignItems: 'flex-end',
  },
  messageBubble: {
    maxWidth: '80%',
    padding: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
  },
  messageBubbleLeft: {
    backgroundColor: COLORS.lightGray,
  },
  messageBubbleRight: {
    backgroundColor: COLORS.primary,
  },
  messageSender: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    marginBottom: SPACING.xs,
    color: COLORS.textSecondary,
  },
  messageText: {
    fontSize: FONT_SIZES.md,
    lineHeight: 20,
    marginBottom: SPACING.xs,
  },
  messageTextLeft: {
    color: COLORS.text,
  },
  messageTextRight: {
    color: COLORS.white,
  },
  messageTime: {
    fontSize: FONT_SIZES.xs,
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
