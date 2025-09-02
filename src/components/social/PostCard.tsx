import React, { useState, useCallback, useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../common';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS } from '../../constants';

interface PostCardProps {
  id: string;
  title: string;
  content: string;
  author: string;
  authorType: 'lawyer' | 'client';
  timestamp: Date;
  likes: number;
  comments: number;
  isLiked: boolean;
  onLike: (postId: string) => void;
  onComment: (postId: string) => void;
  onShare: (postId: string) => void;
  onPress?: (postId: string) => void;
}

export const PostCard: React.FC<PostCardProps> = React.memo(({
  id,
  title,
  content,
  author,
  authorType,
  timestamp,
  likes,
  comments,
  isLiked,
  onLike,
  onComment,
  onShare,
  onPress,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const formattedTimestamp = useMemo(() => {
    const now = new Date();
    const diff = now.getTime() - timestamp.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return '刚刚';
    if (minutes < 60) return `${minutes}分钟前`;
    if (hours < 24) return `${hours}小时前`;
    if (days < 7) return `${days}天前`;
    return timestamp.toLocaleDateString('zh-CN');
  }, [timestamp]);

  const handlePostPress = useCallback(() => {
    if (onPress) {
      onPress(id);
    }
  }, [id, onPress]);

  const handleLike = useCallback(() => {
    onLike(id);
  }, [id, onLike]);

  const handleComment = useCallback(() => {
    onComment(id);
  }, [id, onComment]);

  const handleShare = useCallback(() => {
    Alert.alert(
      '分享帖子',
      '选择分享方式',
      [
        { text: '复制链接', onPress: () => onShare(id) },
        { text: '分享到微信', onPress: () => onShare(id) },
        { text: '取消', style: 'cancel' },
      ]
    );
  }, [id, onShare]);

  const toggleExpanded = useCallback(() => {
    setIsExpanded(!isExpanded);
  }, [isExpanded]);

  const shouldShowExpand = useMemo(() => {
    return content.length > 100;
  }, [content.length]);

  const avatarIcon = useMemo(() => {
    return authorType === 'lawyer' ? 'briefcase' : 'person';
  }, [authorType]);

  const avatarColor = useMemo(() => {
    return authorType === 'lawyer' ? COLORS.primary : COLORS.text.secondary;
  }, [authorType]);

  return (
    <TouchableOpacity onPress={handlePostPress} activeOpacity={0.9}>
      <Card style={styles.container}>
        <View style={styles.header}>
          <View style={styles.authorInfo}>
            <View style={[styles.avatar, authorType === 'lawyer' && styles.lawyerAvatar]}>
              <Ionicons 
                name={avatarIcon} 
                size={20} 
                color={avatarColor} 
              />
            </View>
            <View style={styles.authorDetails}>
              <Text style={styles.authorName}>{author}</Text>
              <View style={styles.authorMeta}>
                <Text style={[styles.authorType, authorType === 'lawyer' && styles.lawyerType]}>
                  {authorType === 'lawyer' ? '律师' : '用户'}
                </Text>
                <Text style={styles.timestamp}>{formattedTimestamp}</Text>
              </View>
            </View>
          </View>
          <TouchableOpacity style={styles.moreButton}>
            <Ionicons name="ellipsis-horizontal" size={20} color={COLORS.text.secondary} />
          </TouchableOpacity>
        </View>

        <Text style={styles.title}>{title}</Text>
        
        <Text 
          style={styles.content} 
          numberOfLines={isExpanded ? undefined : 3}
        >
          {content}
        </Text>
        
        {shouldShowExpand && (
          <TouchableOpacity 
            style={styles.expandButton}
            onPress={toggleExpanded}
          >
            <Text style={styles.expandText}>
              {isExpanded ? '收起' : '展开'}
            </Text>
          </TouchableOpacity>
        )}

        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={handleLike}
          >
            <Ionicons
              name={isLiked ? 'heart' : 'heart-outline'}
              size={18}
              color={isLiked ? COLORS.error : COLORS.text.secondary}
            />
            <Text style={[
              styles.actionText,
              isLiked && { color: COLORS.error }
            ]}>
              {likes}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.actionButton}
            onPress={handleComment}
          >
            <Ionicons name="chatbubble-outline" size={18} color={COLORS.text.secondary} />
            <Text style={styles.actionText}>{comments}</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.actionButton}
            onPress={handleShare}
          >
            <Ionicons name="share-outline" size={18} color={COLORS.text.secondary} />
            <Text style={styles.actionText}>分享</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="bookmark-outline" size={18} color={COLORS.text.secondary} />
            <Text style={styles.actionText}>收藏</Text>
          </TouchableOpacity>
        </View>
      </Card>
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
  },
  authorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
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
  authorDetails: {
    flex: 1,
  },
  authorName: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text.primary,
    marginBottom: SPACING.xs / 2,
  },
  authorMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  authorType: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.text.secondary,
    backgroundColor: COLORS.background.secondary,
    paddingHorizontal: SPACING.xs,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.xs,
    marginRight: SPACING.sm,
  },
  lawyerType: {
    backgroundColor: COLORS.primary + '20',
    color: COLORS.primary,
  },
  timestamp: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.text.secondary,
  },
  moreButton: {
    padding: SPACING.xs,
  },
  title: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text.primary,
    marginBottom: SPACING.sm,
    lineHeight: 22,
  },
  content: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text.secondary,
    lineHeight: 20,
    marginBottom: SPACING.sm,
  },
  expandButton: {
    alignSelf: 'flex-start',
    marginBottom: SPACING.sm,
  },
  expandText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.primary,
    fontWeight: '500',
  },
  actions: {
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
    paddingHorizontal: SPACING.xs,
    flex: 1,
    justifyContent: 'center',
  },
  actionText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    marginLeft: SPACING.xs,
    fontWeight: '500',
  },
});
