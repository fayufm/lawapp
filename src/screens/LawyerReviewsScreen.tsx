import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Card from '../components/common/Card';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import Button from '../components/common/Button';
import { COLORS, FONT_SIZES, SPACING } from '../constants';
import { NavigationProps } from '../types/navigation';
import { getStarRating } from '../utils';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';

interface Review {
  id: string;
  lawyerId: string;
  lawyerName: string;
  clientId: string;
  clientName: string;
  rating: number;
  comment: string;
  createdAt: Date;
  helpful: number;
  consultationId?: string;
}

export default function LawyerReviewsScreen({ route, navigation }: NavigationProps<'LawyerReviews'>) {
  const { lawyerId, lawyerName } = route.params;
  const { user } = useAuth();
  const { showToast } = useToast();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showWriteModal, setShowWriteModal] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [submitting, setSubmitting] = useState(false);

  // 模拟评价数据
  const MOCK_REVIEWS: Review[] = [
    {
      id: '1',
      lawyerId: lawyerId,
      lawyerName: lawyerName,
      clientId: 'client1',
      clientName: '李先生',
      rating: 5,
      comment: '张律师非常专业，帮我解决了复杂的合同纠纷问题。态度认真负责，强烈推荐！',
      createdAt: new Date('2024-01-15'),
      helpful: 12,
      consultationId: 'consultation1'
    },
    {
      id: '2',
      lawyerId: lawyerId,
      lawyerName: lawyerName,
      clientId: 'client2',
      clientName: '陈女士',
      rating: 4,
      comment: '律师在法律方面很有经验，给出的建议很实用。回复也很及时。',
      createdAt: new Date('2024-01-10'),
      helpful: 8,
      consultationId: 'consultation2'
    },
    {
      id: '3',
      lawyerId: lawyerId,
      lawyerName: lawyerName,
      clientId: 'client3',
      clientName: '刘先生',
      rating: 5,
      comment: '处理案件很专业，整个过程都很顺利。收费合理，服务到位。',
      createdAt: new Date('2024-01-08'),
      helpful: 15,
      consultationId: 'consultation3'
    },
    {
      id: '4',
      lawyerId: lawyerId,
      lawyerName: lawyerName,
      clientId: 'client4',
      clientName: '王女士',
      rating: 4,
      comment: '咨询过程很愉快，律师很耐心地解答了我的问题。',
      createdAt: new Date('2024-01-05'),
      helpful: 6,
      consultationId: 'consultation4'
    }
  ];

  useEffect(() => {
    loadReviews();
  }, []);

  const loadReviews = async () => {
    try {
      setLoading(true);
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1000));
      setReviews(MOCK_REVIEWS);
    } catch (error) {
      console.error('Load reviews error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadReviews();
    setRefreshing(false);
  };

  const handleWriteReview = () => {
    if (!user) {
      Alert.alert('提示', '请先登录');
      return;
    }
    if (user.userType !== 'client') {
      Alert.alert('提示', '只有客户可以评价律师');
      return;
    }
    setShowWriteModal(true);
  };

  const handleSubmitReview = async () => {
    if (reviewForm.comment.trim().length < 10) {
      Alert.alert('提示', '请输入至少10个字的评价内容');
      return;
    }

    try {
      setSubmitting(true);
      
      const newReview: Review = {
        id: Date.now().toString(),
        lawyerId: lawyerId,
        lawyerName: lawyerName,
        clientId: user?.id || '',
        clientName: user?.name || '',
        rating: reviewForm.rating,
        comment: reviewForm.comment.trim(),
        createdAt: new Date(),
        helpful: 0
      };

      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setReviews(prev => [newReview, ...prev]);
      setShowWriteModal(false);
      setReviewForm({ rating: 5, comment: '' });
      
      showToast('评价提交成功', 'success');
    } catch (error) {
      showToast('提交评价失败', 'error');
      console.error('Submit review error:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const renderStars = (rating: number) => {
    return (
      <View style={styles.starsContainer}>
        <Text style={styles.starsText}>{getStarRating(rating)}</Text>
        <Text style={styles.ratingText}>{rating.toFixed(1)}</Text>
      </View>
    );
  };

  const renderRatingSelector = () => {
    return (
      <View style={styles.ratingSelector}>
        <Text style={styles.ratingLabel}>评分</Text>
        <View style={styles.starsContainer}>
          {[1, 2, 3, 4, 5].map(star => (
            <TouchableOpacity
              key={star}
              onPress={() => setReviewForm(prev => ({ ...prev, rating: star }))}
            >
              <Ionicons
                name={star <= reviewForm.rating ? 'star' : 'star-outline'}
                size={32}
                color={star <= reviewForm.rating ? '#FFD700' : COLORS.text.secondary}
                style={styles.starButton}
              />
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  };

  const renderReviewItem = ({ item }: { item: Review }) => (
    <View style={styles.reviewCard}>
      <View style={styles.reviewHeader}>
        <View style={styles.reviewerInfo}>
          <Text style={styles.reviewerName}>{item.clientName}</Text>
          {renderStars(item.rating)}
        </View>
        <Text style={styles.reviewDate}>
          {item.createdAt.toLocaleDateString()}
        </Text>
      </View>
      
      <Text style={styles.reviewComment}>{item.comment}</Text>
      
      <View style={styles.reviewFooter}>
        <View style={styles.helpfulContainer}>
          <Ionicons name="thumbs-up-outline" size={14} color={COLORS.text.secondary} />
          <Text style={styles.helpfulText}>有用 ({item.helpful})</Text>
        </View>
      </View>
    </View>
  );

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{lawyerName}的评价</Text>
        {user?.userType === 'client' && (
          <TouchableOpacity
            onPress={handleWriteReview}
            style={styles.writeButton}
          >
            <Ionicons name="add" size={24} color={COLORS.primary} />
          </TouchableOpacity>
        )}
      </View>

      {reviews.length === 0 ? (
        <EmptyState
          icon="star-outline"
          title="暂无评价"
          message="该律师还没有收到客户评价"
        />
      ) : (
        <FlatList
          data={reviews}
          renderItem={renderReviewItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[COLORS.primary]}
            />
          }
        />
      )}

      <Modal
        visible={showWriteModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity
              onPress={() => setShowWriteModal(false)}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color={COLORS.text.primary} />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>评价律师</Text>
            <View style={styles.placeholder} />
          </View>

          <View style={styles.modalContent}>
            <Text style={styles.lawyerName}>评价律师: {lawyerName}</Text>
            
            {renderRatingSelector()}
            
            <View style={styles.commentSection}>
              <Text style={styles.commentLabel}>评价内容</Text>
              <TextInput
                style={styles.commentInput}
                placeholder="请分享您对律师服务的评价（至少10个字）"
                multiline
                numberOfLines={4}
                value={reviewForm.comment}
                onChangeText={(text) => setReviewForm(prev => ({ ...prev, comment: text }))}
                maxLength={500}
              />
              <Text style={styles.characterCount}>
                {reviewForm.comment.length}/500
              </Text>
            </View>
          </View>

          <View style={styles.modalFooter}>
            <Button
              title="提交评价"
              onPress={handleSubmitReview}
              loading={submitting}
              disabled={reviewForm.comment.trim().length < 10}
            />
          </View>
        </View>
      </Modal>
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
    alignItems: 'center',
    paddingTop: 50,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
    backgroundColor: COLORS.background.primary,
  },
  backButton: {
    marginRight: SPACING.md,
  },
  headerTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text.primary,
  },
  listContainer: {
    padding: SPACING.lg,
  },
  reviewCard: {
    backgroundColor: COLORS.background.primary,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    borderRadius: 8,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
  },
  reviewerInfo: {
    flex: 1,
  },
  reviewerName: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text.primary,
    marginBottom: SPACING.xs,
  },
  starsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  starsText: {
    fontSize: FONT_SIZES.sm,
    color: '#FFD700',
    marginRight: SPACING.xs,
  },
  ratingText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
  },
  reviewDate: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
  },
  reviewComment: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text.primary,
    lineHeight: 22,
    marginBottom: SPACING.sm,
  },
  reviewFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  helpfulContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  helpfulText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    marginLeft: SPACING.xs,
  },
  writeButton: {
    padding: SPACING.xs,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: COLORS.background.secondary,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
    backgroundColor: COLORS.background.primary,
  },
  closeButton: {
    padding: SPACING.xs,
  },
  modalTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text.primary,
  },
  placeholder: {
    width: 32,
  },
  modalContent: {
    flex: 1,
    padding: SPACING.lg,
  },
  lawyerName: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text.primary,
    marginBottom: SPACING.lg,
  },
  ratingSelector: {
    marginBottom: SPACING.lg,
  },
  ratingLabel: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text.primary,
    marginBottom: SPACING.sm,
  },
  starButton: {
    marginRight: SPACING.xs,
  },
  commentSection: {
    flex: 1,
  },
  commentLabel: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text.primary,
    marginBottom: SPACING.sm,
  },
  commentInput: {
    borderWidth: 1,
    borderColor: COLORS.border.light,
    borderRadius: 8,
    padding: SPACING.md,
    fontSize: FONT_SIZES.md,
    color: COLORS.text.primary,
    textAlignVertical: 'top',
    minHeight: 120,
    backgroundColor: COLORS.background.primary,
  },
  characterCount: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    textAlign: 'right',
    marginTop: SPACING.xs,
  },
  modalFooter: {
    padding: SPACING.lg,
    backgroundColor: COLORS.background.primary,
  },
});
