import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
  Modal,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS } from '../constants';
import { NavigationProps } from '../types/navigation';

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

interface ReviewFormData {
  rating: number;
  comment: string;
}

export default function ClientReviewsScreen({ navigation, route }: NavigationProps<'ClientReviews'>) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showWriteModal, setShowWriteModal] = useState(false);
  const [selectedLawyer, setSelectedLawyer] = useState<{ id: string; name: string } | null>(null);
  const [reviewForm, setReviewForm] = useState<ReviewFormData>({ rating: 5, comment: '' });
  const [submitting, setSubmitting] = useState(false);

  // 模拟评价数据
  const MOCK_REVIEWS: Review[] = [
    {
      id: '1',
      lawyerId: '1',
      lawyerName: '张律师',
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
      lawyerId: '2',
      lawyerName: '王律师',
      clientId: 'client2',
      clientName: '陈女士',
      rating: 4,
      comment: '王律师在劳动法方面很有经验，给出的建议很实用。回复也很及时。',
      createdAt: new Date('2024-01-10'),
      helpful: 8,
      consultationId: 'consultation2'
    },
    {
      id: '3',
      lawyerId: '1',
      lawyerName: '张律师',
      clientId: 'client3',
      clientName: '刘先生',
      rating: 5,
      comment: '处理房产纠纷很专业，整个过程都很顺利。收费合理，服务到位。',
      createdAt: new Date('2024-01-08'),
      helpful: 15,
      consultationId: 'consultation3'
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
      
      if (user?.userType === 'client') {
        // 客户查看自己写的评价
        setReviews(MOCK_REVIEWS.filter(review => review.clientId === user.id));
      } else {
        // 律师查看收到的评价
        setReviews(MOCK_REVIEWS.filter(review => review.lawyerId === user?.id));
      }
    } catch (error) {
      showToast('加载评价失败', 'error');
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

  const handleWriteReview = (lawyer?: { id: string; name: string }) => {
    if (lawyer) {
      setSelectedLawyer(lawyer);
    }
    setShowWriteModal(true);
  };

  const handleSubmitReview = async () => {
    if (!selectedLawyer) return;
    
    if (reviewForm.comment.trim().length < 10) {
      Alert.alert('提示', '请输入至少10个字的评价内容');
      return;
    }

    try {
      setSubmitting(true);
      
      const newReview: Review = {
        id: Date.now().toString(),
        lawyerId: selectedLawyer.id,
        lawyerName: selectedLawyer.name,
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
      setSelectedLawyer(null);
      
      showToast('评价提交成功', 'success');
    } catch (error) {
      showToast('提交评价失败', 'error');
      console.error('Submit review error:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleHelpful = async (reviewId: string) => {
    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 300));
      
      setReviews(prev => prev.map(review => 
        review.id === reviewId 
          ? { ...review, helpful: review.helpful + 1 }
          : review
      ));
      
      showToast('感谢您的反馈', 'success');
    } catch (error) {
      showToast('操作失败', 'error');
    }
  };

  const renderStars = (rating: number, size: number = 16) => {
    return (
      <View style={styles.starsContainer}>
        {[1, 2, 3, 4, 5].map(star => (
          <Ionicons
            key={star}
            name={star <= rating ? 'star' : 'star-outline'}
            size={size}
            color={star <= rating ? COLORS.warning : COLORS.lightGray}
          />
        ))}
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
                color={star <= reviewForm.rating ? COLORS.warning : COLORS.lightGray}
                style={styles.starButton}
              />
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  };

  const renderReviewItem = ({ item }: { item: Review }) => (
    <Card style={styles.reviewCard}>
      <View style={styles.reviewHeader}>
        <View style={styles.reviewerInfo}>
          <Text style={styles.reviewerName}>
            {user?.userType === 'lawyer' ? item.clientName : item.lawyerName}
          </Text>
          {renderStars(item.rating)}
        </View>
        <Text style={styles.reviewDate}>
          {item.createdAt.toLocaleDateString()}
        </Text>
      </View>
      
      <Text style={styles.reviewComment}>{item.comment}</Text>
      
      <View style={styles.reviewFooter}>
        <TouchableOpacity
          style={styles.helpfulButton}
          onPress={() => handleHelpful(item.id)}
        >
          <Ionicons name="thumbs-up-outline" size={16} color={COLORS.primary} />
          <Text style={styles.helpfulText}>有用 ({item.helpful})</Text>
        </TouchableOpacity>
      </View>
    </Card>
  );

  const renderWriteReviewModal = () => (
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
            <Ionicons name="close" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.modalTitle}>写评价</Text>
          <View style={styles.placeholder} />
        </View>

        <View style={styles.modalContent}>
          {selectedLawyer && (
            <Text style={styles.lawyerName}>评价律师: {selectedLawyer.name}</Text>
          )}
          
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
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {user?.userType === 'client' ? '我的评价' : '收到的评价'}
        </Text>
        {user?.userType === 'client' && (
          <TouchableOpacity
            onPress={() => handleWriteReview()}
            style={styles.writeButton}
          >
            <Ionicons name="add" size={24} color={COLORS.primary} />
          </TouchableOpacity>
        )}
      </View>

      {reviews.length === 0 ? (
        <EmptyState
          icon="star-outline"
          title={user?.userType === 'client' ? '暂无评价' : '暂未收到评价'}
          message={
            user?.userType === 'client' 
              ? '您还没有写过评价，快去评价您咨询过的律师吧'
              : '还没有客户给您写评价，继续提供优质服务吧'
          }
          actionText={user?.userType === 'client' ? '写评价' : undefined}
          onAction={user?.userType === 'client' ? () => handleWriteReview() : undefined}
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

      {renderWriteReviewModal()}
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
  writeButton: {
    padding: SPACING.xs,
  },
  placeholder: {
    width: 32,
  },
  listContainer: {
    padding: SPACING.md,
  },
  reviewCard: {
    marginBottom: SPACING.md,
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
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  starsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reviewDate: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  reviewComment: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    lineHeight: 22,
    marginBottom: SPACING.sm,
  },
  reviewFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  helpfulButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.sm,
  },
  helpfulText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.primary,
    marginLeft: SPACING.xs,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  closeButton: {
    padding: SPACING.xs,
  },
  modalTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
  },
  modalContent: {
    flex: 1,
    padding: SPACING.md,
  },
  lawyerName: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.lg,
  },
  ratingSelector: {
    marginBottom: SPACING.lg,
  },
  ratingLabel: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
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
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  commentInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    textAlignVertical: 'top',
    minHeight: 120,
  },
  characterCount: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    textAlign: 'right',
    marginTop: SPACING.xs,
  },
  modalFooter: {
    padding: SPACING.md,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
});
