import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Card from '../components/common/Card';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import Button from '../components/common/Button';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS, URGENCY_LEVELS } from '../constants';
import { useAuth } from '../contexts/AuthContext';
import { consultationService } from '../services/api';
import { ConsultationRequest, NavigationProps } from '../types';
import { formatTime, formatPrice } from '../utils';

export default function ConsultationRequestsScreen({ navigation }: NavigationProps<'ConsultationRequests'>) {
  const { user } = useAuth();
  const [requests, setRequests] = useState<ConsultationRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'pending' | 'accepted' | 'completed'>('all');

  useEffect(() => {
    loadRequests();
  }, [filter]);

  const loadRequests = async () => {
    try {
      setLoading(true);
      const consultationRequests = user?.userType === 'lawyer' 
        ? await consultationService.getLawyerRequests(user.id)
        : await consultationService.getClientRequests(user?.id || '');
      setRequests(consultationRequests.filter(req => filter === 'all' || req.status === filter));
    } catch (error) {
      console.error('Load requests error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadRequests();
    setRefreshing(false);
  };

  const handleRequestAction = async (requestId: string, action: 'accept' | 'reject' | 'complete') => {
    try {
      const status = action === 'accept' ? 'accepted' : action === 'reject' ? 'cancelled' : 'completed';
      await consultationService.updateRequestStatus(requestId, status);
      await loadRequests();
      
      const actionText = {
        accept: '接受',
        reject: '拒绝',
        complete: '完成'
      }[action];
      
      Alert.alert('成功', `已${actionText}咨询请求`);
    } catch (error) {
      Alert.alert('错误', '操作失败，请重试');
      console.error('Request action error:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return COLORS.warning;
      case 'accepted': return COLORS.info;
      case 'completed': return COLORS.success;
      case 'rejected': return COLORS.error;
      default: return COLORS.text.secondary;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return '待处理';
      case 'accepted': return '已接受';
      case 'completed': return '已完成';
      case 'rejected': return '已拒绝';
      default: return status;
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'urgent': return COLORS.error;
      case 'normal': return COLORS.warning;
      case 'low': return COLORS.success;
      default: return COLORS.text.secondary;
    }
  };

  const renderRequestItem = ({ item }: { item: ConsultationRequest }) => (
    <Card style={styles.requestCard}>
      <View style={styles.requestHeader}>
        <View style={styles.requestInfo}>
          <Text style={styles.requestTitle}>{item.title}</Text>
          <Text style={styles.requestClient}>
            {user?.userType === 'lawyer' ? `客户：${item.clientName}` : `律师：${item.lawyerName}`}
          </Text>
        </View>
        <View style={styles.requestMeta}>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
            <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
              {getStatusText(item.status)}
            </Text>
          </View>
          <View style={[styles.urgencyBadge, { backgroundColor: getUrgencyColor(item.urgency) + '20' }]}>
            <Text style={[styles.urgencyText, { color: getUrgencyColor(item.urgency) }]}>
              {URGENCY_LEVELS.find(u => u.value === item.urgency)?.label || item.urgency}
            </Text>
          </View>
        </View>
      </View>

      <Text style={styles.requestDescription} numberOfLines={2}>
        {item.description}
      </Text>

      <View style={styles.requestDetails}>
        <View style={styles.requestDetail}>
          <Ionicons name="time-outline" size={16} color={COLORS.text.secondary} />
          <Text style={styles.requestDetailText}>
            {formatTime(item.createdAt)}
          </Text>
        </View>
        <View style={styles.requestDetail}>
          <Ionicons name="cash-outline" size={16} color={COLORS.text.secondary} />
          <Text style={styles.requestDetailText}>
            ¥{typeof item.budget === 'object' ? `${item.budget.min}-${item.budget.max}` : item.budget}
          </Text>
        </View>
      </View>

      {user?.userType === 'lawyer' && item.status === 'pending' && (
        <View style={styles.actionButtons}>
          <Button
            title="拒绝"
            variant="outline"
            size="small"
            onPress={() => handleRequestAction(item.id, 'reject')}
            style={styles.rejectButton}
          />
          <Button
            title="接受"
            size="small"
            onPress={() => handleRequestAction(item.id, 'accept')}
            style={styles.acceptButton}
          />
        </View>
      )}

      {user?.userType === 'lawyer' && item.status === 'accepted' && (
        <View style={styles.actionButtons}>
          <Button
            title="标记完成"
            size="small"
            onPress={() => handleRequestAction(item.id, 'complete')}
            style={styles.completeButton}
          />
        </View>
      )}

      <TouchableOpacity
        style={styles.viewButton}
        onPress={() => {
          Alert.alert('查看详情', '详情页面开发中...');
        }}
      >
        <Text style={styles.viewButtonText}>查看详情</Text>
        <Ionicons name="chevron-forward" size={16} color={COLORS.primary} />
      </TouchableOpacity>
    </Card>
  );

  const renderFilterTabs = () => (
    <View style={styles.filterTabs}>
      {[
        { key: 'all', label: '全部' },
        { key: 'pending', label: '待处理' },
        { key: 'accepted', label: '已接受' },
        { key: 'completed', label: '已完成' },
      ].map((tab) => (
        <TouchableOpacity
          key={tab.key}
          style={[
            styles.filterTab,
            filter === tab.key && styles.filterTabActive
          ]}
          onPress={() => setFilter(tab.key as any)}
        >
          <Text style={[
            styles.filterTabText,
            filter === tab.key && styles.filterTabTextActive
          ]}>
            {tab.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>
          {user?.userType === 'lawyer' ? '咨询请求' : '我的咨询'}
        </Text>
        {user?.userType === 'client' && (
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => navigation.navigate('CreateConsultation')}
          >
            <Ionicons name="add" size={24} color={COLORS.primary} />
          </TouchableOpacity>
        )}
      </View>

      {renderFilterTabs()}

      {loading && !refreshing ? (
        <LoadingSpinner text="加载中..." />
      ) : requests.length === 0 ? (
        <EmptyState
          icon="document-text-outline"
          title="暂无咨询请求"
          message={filter === 'all' ? "还没有任何咨询请求" : `暂无${renderFilterTabs().props.children.find((tab: any) => tab.key === filter)?.props.children}的请求`}
        />
      ) : (
        <FlatList
          data={requests}
          renderItem={renderRequestItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[COLORS.primary]}
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background.secondary,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 50,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
    backgroundColor: COLORS.background.primary,
  },
  title: {
    fontSize: FONT_SIZES.xxxl,
    fontWeight: 'bold',
    color: COLORS.text.primary,
  },
  addButton: {
    padding: SPACING.sm,
  },
  filterTabs: {
    flexDirection: 'row',
    backgroundColor: COLORS.background.primary,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  filterTab: {
    flex: 1,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  filterTabActive: {
    borderBottomColor: COLORS.primary,
  },
  filterTabText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
  },
  filterTabTextActive: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  listContainer: {
    paddingBottom: SPACING.lg,
  },
  requestCard: {
    marginTop: SPACING.md,
  },
  requestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
  },
  requestInfo: {
    flex: 1,
    marginRight: SPACING.md,
  },
  requestTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: 'bold',
    color: COLORS.text.primary,
    marginBottom: SPACING.xs,
  },
  requestClient: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
  },
  requestMeta: {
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
  urgencyBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
  },
  urgencyText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
  },
  requestDescription: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.primary,
    lineHeight: 20,
    marginBottom: SPACING.md,
  },
  requestDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  requestDetail: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  requestDetailText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    marginLeft: SPACING.xs,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  rejectButton: {
    flex: 1,
  },
  acceptButton: {
    flex: 1,
  },
  completeButton: {
    flex: 1,
  },
  viewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.border.light,
  },
  viewButtonText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.primary,
    marginRight: SPACING.xs,
  },
});
