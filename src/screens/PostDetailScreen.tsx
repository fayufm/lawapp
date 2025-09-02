import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  FlatList,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Card from '../components/common/Card';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS } from '../constants';
import { CommunityPost, CommunityComment } from '../types';
import { communityService } from '../services/communityService';

interface PostDetailScreenProps {
  navigation: any;
  route: {
    params: {
      postId: string;
      post?: CommunityPost;
    };
  };
}

export default function PostDetailScreen({ navigation, route }: PostDetailScreenProps) {
  const { user } = useAuth();
  const { postId, post: initialPost } = route.params;
  const [post, setPost] = useState<CommunityPost | null>(initialPost || null);
  const [comments, setComments] = useState<CommunityComment[]>([]);
  const [loading, setLoading] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  useEffect(() => {
    loadPostDetails();
    loadComments();
  }, [postId]);

  const loadPostDetails = async () => {
    if (post) return; // 如果已有帖子数据，跳过加载
    
    try {
      setLoading(true);
      // TODO: 实现获取单个帖子详情的API
      // const postData = await communityService.getPost(postId);
      // setPost(postData);
    } catch (error) {
      console.error('Load post error:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadComments = async () => {
    try {
      const commentsData = await communityService.getPostComments(postId);
      setComments(commentsData);
    } catch (error) {
      console.error('Load comments error:', error);
    }
  };

  const handleLike = async () => {
    if (!post || !user) return;

    try {
      const result = await communityService.toggleLike(post.id, user.id);
      setPost({
        ...post,
        likes: result.likes,
        isLiked: result.isLiked,
      });
    } catch (error) {
      Alert.alert('错误', '操作失败，请重试');
    }
  };

  const handleBookmark = async () => {
    if (!post || !user) return;

    try {
      const result = await communityService.toggleBookmark(post.id, user.id);
      setPost({
        ...post,
        isBookmarked: result.isBookmarked,
      });
      Alert.alert('提示', result.isBookmarked ? '已收藏' : '已取消收藏');
    } catch (error) {
      Alert.alert('错误', '操作失败，请重试');
    }
  };

  const handleSubmitComment = async () => {
    if (!commentText.trim() || !user) return;

    try {
      setSubmittingComment(true);
      const newComment = await communityService.addComment(
        postId,
        commentText.trim(),
        user.id,
        user.userType
      );
      setComments([newComment, ...comments]);
      setCommentText('');
      
      // 更新帖子评论数
      if (post) {
        setPost({
          ...post,
          comments: post.comments + 1,
        });
      }
    } catch (error) {
      Alert.alert('错误', '评论发布失败，请重试');
    } finally {
      setSubmittingComment(false);
    }
  };

  const formatTimestamp = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return '刚刚';
    if (minutes < 60) return `${minutes}分钟前`;
    if (hours < 24) return `${hours}小时前`;
    if (days < 7) return `${days}天前`;
    return date.toLocaleDateString('zh-CN');
  };

  const renderComment = ({ item }: { item: CommunityComment }) => (
    <Card style={styles.commentCard}>
      <View style={styles.commentHeader}>
        <View style={styles.commentAuthor}>
          <View style={[styles.commentAvatar, item.authorType === 'lawyer' && styles.lawyerAvatar]}>
            <Ionicons 
              name={item.authorType === 'lawyer' ? 'briefcase' : 'person'} 
              size={16} 
              color={item.authorType === 'lawyer' ? COLORS.primary : COLORS.text.secondary} 
            />
          </View>
          <View>
            <Text style={styles.commentAuthorName}>{item.author}</Text>
            <Text style={styles.commentTime}>{formatTimestamp(item.timestamp)}</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.commentLikeButton}>
          <Ionicons
            name={item.isLiked ? 'heart' : 'heart-outline'}
            size={16}
            color={item.isLiked ? COLORS.error : COLORS.text.secondary}
          />
          <Text style={[styles.commentLikeText, item.isLiked && { color: COLORS.error }]}>
            {item.likes}
          </Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.commentContent}>{item.content}</Text>
      
      {item.replies && item.replies.length > 0 && (
        <View style={styles.repliesContainer}>
          {item.replies.map((reply) => (
            <View key={reply.id} style={styles.replyItem}>
              <Text style={styles.replyAuthor}>{reply.author}: </Text>
              <Text style={styles.replyContent}>{reply.content}</Text>
            </View>
          ))}
        </View>
      )}
    </Card>
  );

  if (loading) {
    return <LoadingSpinner text="加载中..." />;
  }

  if (!post) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>帖子不存在</Text>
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
          <Ionicons name="arrow-back" size={24} color={COLORS.text.primary} />
        </TouchableOpacity>
        <Text style={styles.title}>帖子详情</Text>
        <TouchableOpacity style={styles.shareButton}>
          <Ionicons name="share-outline" size={24} color={COLORS.text.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        {/* 帖子内容 */}
        <Card style={styles.postCard}>
          <View style={styles.postHeader}>
            <View style={styles.authorInfo}>
              <View style={[styles.avatar, post.authorType === 'lawyer' && styles.lawyerAvatar]}>
                <Ionicons 
                  name={post.authorType === 'lawyer' ? 'briefcase' : 'person'} 
                  size={20} 
                  color={post.authorType === 'lawyer' ? COLORS.primary : COLORS.text.secondary} 
                />
              </View>
              <View>
                <Text style={styles.authorName}>{post.author}</Text>
                <Text style={styles.postTime}>{formatTimestamp(post.timestamp)}</Text>
              </View>
            </View>
          </View>

          <Text style={styles.postTitle}>{post.title}</Text>
          <Text style={styles.postContent}>{post.content}</Text>

          {post.tags && post.tags.length > 0 && (
            <View style={styles.tagsContainer}>
              {post.tags.map((tag, index) => (
                <View key={index} style={styles.tagItem}>
                  <Text style={styles.tagText}>{tag}</Text>
                </View>
              ))}
            </View>
          )}

          <View style={styles.postActions}>
            <TouchableOpacity style={styles.actionButton} onPress={handleLike}>
              <Ionicons
                name={post.isLiked ? 'heart' : 'heart-outline'}
                size={20}
                color={post.isLiked ? COLORS.error : COLORS.text.secondary}
              />
              <Text style={[styles.actionText, post.isLiked && { color: COLORS.error }]}>
                {post.likes}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton}>
              <Ionicons name="chatbubble-outline" size={20} color={COLORS.text.secondary} />
              <Text style={styles.actionText}>{post.comments}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton} onPress={handleBookmark}>
              <Ionicons
                name={post.isBookmarked ? 'bookmark' : 'bookmark-outline'}
                size={20}
                color={post.isBookmarked ? COLORS.primary : COLORS.text.secondary}
              />
              <Text style={[styles.actionText, post.isBookmarked && { color: COLORS.primary }]}>
                收藏
              </Text>
            </TouchableOpacity>
          </View>
        </Card>

        {/* 评论区 */}
        <View style={styles.commentsSection}>
          <Text style={styles.commentsTitle}>评论 ({comments.length})</Text>
          
          <FlatList
            data={comments}
            renderItem={renderComment}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
          />
        </View>
      </ScrollView>

      {/* 评论输入框 */}
      <View style={styles.commentInput}>
        <TextInput
          style={styles.textInput}
          value={commentText}
          onChangeText={setCommentText}
          placeholder="写下你的评论..."
          placeholderTextColor={COLORS.text.secondary}
          multiline
          maxLength={500}
        />
        <TouchableOpacity
          style={[styles.submitButton, !commentText.trim() && styles.submitButtonDisabled]}
          onPress={handleSubmitComment}
          disabled={!commentText.trim() || submittingComment}
        >
          {submittingComment ? (
            <LoadingSpinner size="small" />
          ) : (
            <Ionicons name="send" size={20} color={COLORS.background.primary} />
          )}
        </TouchableOpacity>
      </View>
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
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
    backgroundColor: COLORS.background.primary,
  },
  backButton: {
    padding: SPACING.xs,
  },
  title: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text.primary,
    flex: 1,
    textAlign: 'center',
  },
  shareButton: {
    padding: SPACING.xs,
  },
  content: {
    flex: 1,
    padding: SPACING.lg,
  },
  postCard: {
    marginBottom: SPACING.lg,
  },
  postHeader: {
    marginBottom: SPACING.md,
  },
  authorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.background.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.sm,
  },
  lawyerAvatar: {
    backgroundColor: COLORS.primary + '20',
  },
  authorName: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text.primary,
  },
  postTime: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.text.secondary,
    marginTop: 2,
  },
  postTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.text.primary,
    marginBottom: SPACING.md,
    lineHeight: 26,
  },
  postContent: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text.secondary,
    lineHeight: 22,
    marginBottom: SPACING.lg,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: SPACING.lg,
  },
  tagItem: {
    backgroundColor: COLORS.primary + '20',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
    marginRight: SPACING.sm,
    marginBottom: SPACING.xs,
  },
  tagText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.primary,
    fontWeight: '500',
  },
  postActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border.light,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
  },
  actionText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    marginLeft: SPACING.xs,
    fontWeight: '500',
  },
  commentsSection: {
    marginTop: SPACING.md,
  },
  commentsTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text.primary,
    marginBottom: SPACING.md,
  },
  commentCard: {
    marginBottom: SPACING.md,
  },
  commentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  commentAuthor: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  commentAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.background.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.sm,
  },
  commentAuthorName: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.text.primary,
  },
  commentTime: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.text.secondary,
    marginTop: 2,
  },
  commentLikeButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  commentLikeText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.text.secondary,
    marginLeft: SPACING.xs,
  },
  commentContent: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    lineHeight: 18,
  },
  repliesContainer: {
    marginTop: SPACING.sm,
    paddingLeft: SPACING.lg,
    borderLeftWidth: 2,
    borderLeftColor: COLORS.border.light,
  },
  replyItem: {
    flexDirection: 'row',
    marginBottom: SPACING.xs,
  },
  replyAuthor: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    color: COLORS.primary,
  },
  replyContent: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.text.secondary,
    flex: 1,
  },
  commentInput: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: SPACING.lg,
    backgroundColor: COLORS.background.primary,
    borderTopWidth: 1,
    borderTopColor: COLORS.border.light,
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.border.light,
    borderRadius: BORDER_RADIUS.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    fontSize: FONT_SIZES.md,
    color: COLORS.text.primary,
    maxHeight: 100,
    marginRight: SPACING.sm,
  },
  submitButton: {
    backgroundColor: COLORS.primary,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitButtonDisabled: {
    backgroundColor: COLORS.background.secondary,
  },
  errorText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text.secondary,
    textAlign: 'center',
    marginTop: SPACING.xl,
  },
});
