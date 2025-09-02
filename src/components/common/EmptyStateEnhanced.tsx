// 增强的空状态组件
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS } from '../../constants';

interface EmptyStateEnhancedProps {
  icon?: keyof typeof Ionicons.glyphMap;
  image?: any;
  title: string;
  description?: string;
  actionText?: string;
  onAction?: () => void;
  style?: any;
}

export const EmptyStateEnhanced: React.FC<EmptyStateEnhancedProps> = ({
  icon = 'document-outline',
  image,
  title,
  description,
  actionText,
  onAction,
  style,
}) => {
  return (
    <View style={[styles.container, style]}>
      <View style={styles.content}>
        {image ? (
          <Image source={image} style={styles.image} resizeMode="contain" />
        ) : (
          <View style={styles.iconContainer}>
            <Ionicons name={icon} size={64} color={COLORS.gray} />
          </View>
        )}
        
        <Text style={styles.title}>{title}</Text>
        
        {description && (
          <Text style={styles.description}>{description}</Text>
        )}
        
        {actionText && onAction && (
          <TouchableOpacity style={styles.actionButton} onPress={onAction}>
            <Text style={styles.actionText}>{actionText}</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

// 预定义的空状态组件
export const NoLawyers: React.FC<{ onRefresh?: () => void }> = ({ onRefresh }) => (
  <EmptyStateEnhanced
    icon="people-outline"
    title="暂无律师"
    description="当前没有找到符合条件的律师，请尝试调整筛选条件"
    actionText={onRefresh ? "刷新" : undefined}
    onAction={onRefresh}
  />
);

export const NoMessages: React.FC<{ onStartChat?: () => void }> = ({ onStartChat }) => (
  <EmptyStateEnhanced
    icon="chatbubbles-outline"
    title="暂无消息"
    description="还没有任何对话记录，开始与律师沟通吧"
    actionText={onStartChat ? "开始咨询" : undefined}
    onAction={onStartChat}
  />
);

export const NoCommissions: React.FC<{ onCreateCommission?: () => void }> = ({ onCreateCommission }) => (
  <EmptyStateEnhanced
    icon="briefcase-outline"
    title="暂无委托"
    description="还没有任何委托记录，发布您的法律需求"
    actionText={onCreateCommission ? "发布委托" : undefined}
    onAction={onCreateCommission}
  />
);

export const NoSearchResults: React.FC<{ onClearSearch?: () => void }> = ({ onClearSearch }) => (
  <EmptyStateEnhanced
    icon="search-outline"
    title="无搜索结果"
    description="没有找到相关内容，请尝试其他关键词"
    actionText={onClearSearch ? "清除搜索" : undefined}
    onAction={onClearSearch}
  />
);

export const NetworkError: React.FC<{ onRetry?: () => void }> = ({ onRetry }) => (
  <EmptyStateEnhanced
    icon="wifi-outline"
    title="网络异常"
    description="请检查网络连接后重试"
    actionText={onRetry ? "重试" : undefined}
    onAction={onRetry}
  />
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.xxxl,
  },
  content: {
    alignItems: 'center',
    maxWidth: 300,
  },
  iconContainer: {
    marginBottom: SPACING.xl,
    opacity: 0.6,
  },
  image: {
    width: 120,
    height: 120,
    marginBottom: SPACING.xl,
    opacity: 0.6,
  },
  title: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '600',
    color: COLORS.text.primary,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  description: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text.secondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: SPACING.xl,
  },
  actionButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
  },
  actionText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.md,
    fontWeight: '500',
  },
});

export default EmptyStateEnhanced;
