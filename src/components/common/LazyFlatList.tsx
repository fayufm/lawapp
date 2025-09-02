// 优化的长列表组件
import React, { memo, useCallback, useMemo } from 'react';
import {
  FlatList,
  FlatListProps,
  View,
  StyleSheet,
  ActivityIndicator,
  Text,
  RefreshControl,
} from 'react-native';
import { COLORS, SPACING } from '../../constants';
import { logger } from '../../utils/logger';

interface LazyFlatListProps<T> extends Omit<FlatListProps<T>, 'renderItem'> {
  data: T[];
  renderItem: ({ item, index }: { item: T; index: number }) => React.ReactElement;
  loading?: boolean;
  error?: string;
  emptyMessage?: string;
  onRefresh?: () => void;
  onLoadMore?: () => void;
  hasMore?: boolean;
  loadingMore?: boolean;
  itemHeight?: number;
  cacheSize?: number;
}

function LazyFlatListComponent<T>({
  data,
  renderItem,
  loading = false,
  error,
  emptyMessage = '暂无数据',
  onRefresh,
  onLoadMore,
  hasMore = false,
  loadingMore = false,
  itemHeight,
  cacheSize = 10,
  ...props
}: LazyFlatListProps<T>) {
  
  // 优化的渲染项组件
  const MemoizedRenderItem = useCallback(
    ({ item, index }: { item: T; index: number }) => renderItem({ item, index }),
    [renderItem]
  );

  // 获取项目布局（用于性能优化）
  const getItemLayout = useCallback(
    (data: any, index: number) => {
      if (!itemHeight) return undefined;
      return {
        length: itemHeight,
        offset: itemHeight * index,
        index,
      };
    },
    [itemHeight]
  );

  // 键提取器
  const keyExtractor = useCallback((item: any, index: number) => {
    return item?.id?.toString() || index.toString();
  }, []);

  // 加载更多处理
  const handleLoadMore = useCallback(() => {
    if (hasMore && !loadingMore && onLoadMore) {
      logger.debug('触发加载更多', 'LazyFlatList');
      onLoadMore();
    }
  }, [hasMore, loadingMore, onLoadMore]);

  // 下拉刷新控制
  const refreshControl = useMemo(() => {
    if (!onRefresh) return undefined;
    
    return (
      <RefreshControl
        refreshing={loading}
        onRefresh={onRefresh}
        colors={[COLORS.primary]}
        tintColor={COLORS.primary}
      />
    );
  }, [loading, onRefresh]);

  // 底部加载更多组件
  const renderFooter = useCallback(() => {
    if (!hasMore && data.length > 0) return null;
    
    if (loadingMore) {
      return (
        <View style={styles.footer}>
          <ActivityIndicator size="small" color={COLORS.primary} />
          <Text style={styles.footerText}>加载中...</Text>
        </View>
      );
    }
    
    if (hasMore) {
      return (
        <View style={styles.footer}>
          <Text style={styles.footerText}>上拉加载更多</Text>
        </View>
      );
    }
    
    return null;
  }, [hasMore, loadingMore, data.length]);

  // 空状态组件
  const renderEmpty = useCallback(() => {
    if (loading) {
      return (
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.emptyText}>加载中...</Text>
        </View>
      );
    }
    
    if (error) {
      return (
        <View style={styles.emptyContainer}>
          <Text style={styles.errorText}>加载失败</Text>
          <Text style={styles.emptyText}>{error}</Text>
        </View>
      );
    }
    
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>{emptyMessage}</Text>
      </View>
    );
  }, [loading, error, emptyMessage]);

  // 性能优化配置
  const optimizedProps = useMemo(() => ({
    removeClippedSubviews: true,
    maxToRenderPerBatch: 5,
    updateCellsBatchingPeriod: 50,
    initialNumToRender: 10,
    windowSize: 10,
    getItemLayout: itemHeight ? (data: any, index: number) => ({
      length: itemHeight,
      offset: itemHeight * index,
      index,
    }) : undefined,
  }), [itemHeight]);

  return (
    <FlatList
      data={data}
      renderItem={MemoizedRenderItem}
      keyExtractor={keyExtractor}
      onEndReached={handleLoadMore}
      onEndReachedThreshold={0.1}
      refreshControl={refreshControl}
      ListFooterComponent={renderFooter}
      ListEmptyComponent={renderEmpty}
      showsVerticalScrollIndicator={false}
      {...optimizedProps}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  footer: {
    padding: SPACING.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerText: {
    color: COLORS.gray,
    fontSize: 14,
    marginTop: SPACING.xs,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: SPACING.xxxl,
  },
  emptyText: {
    color: COLORS.gray,
    fontSize: 16,
    textAlign: 'center',
    marginTop: SPACING.md,
  },
  errorText: {
    color: COLORS.error,
    fontSize: 16,
    textAlign: 'center',
    fontWeight: '500',
  },
});

export const LazyFlatList = memo(LazyFlatListComponent) as <T>(
  props: LazyFlatListProps<T>
) => React.ReactElement;

export default LazyFlatList;
