// 优化的图片组件，支持懒加载和缓存
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Image,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
  Text,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING } from '../../constants';
import { logger } from '../../utils/logger';

interface OptimizedImageProps {
  source: { uri: string } | number;
  style?: any;
  width?: number;
  height?: number;
  resizeMode?: 'cover' | 'contain' | 'stretch' | 'repeat' | 'center';
  placeholder?: React.ReactNode;
  fallback?: React.ReactNode;
  lazy?: boolean;
  quality?: 'low' | 'medium' | 'high';
  onLoad?: () => void;
  onError?: (error: any) => void;
}

const { width: screenWidth } = Dimensions.get('window');

export const OptimizedImage: React.FC<OptimizedImageProps> = ({
  source,
  style,
  width,
  height,
  resizeMode = 'cover',
  placeholder,
  fallback,
  lazy = true,
  quality = 'medium',
  onLoad,
  onError,
}) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [inView, setInView] = useState(!lazy);
  const viewRef = useRef<View>(null);

  // 懒加载逻辑
  useEffect(() => {
    if (!lazy) return;

    const checkInView = () => {
      if (viewRef.current) {
        viewRef.current.measure((x, y, width, height, pageX, pageY) => {
          const screenHeight = Dimensions.get('window').height;
          const isVisible = pageY < screenHeight && pageY + height > 0;
          if (isVisible && !inView) {
            setInView(true);
          }
        });
      }
    };

    const timer = setTimeout(checkInView, 100);
    return () => clearTimeout(timer);
  }, [lazy, inView]);

  // 图片质量优化
  const getOptimizedSource = () => {
    if (typeof source === 'number') return source;
    
    const { uri } = source;
    if (!uri) return source;

    // 根据质量设置调整图片参数
    const qualityParams = {
      low: { w: Math.min(width || screenWidth * 0.5, 300), q: 60 },
      medium: { w: Math.min(width || screenWidth * 0.8, 600), q: 80 },
      high: { w: width || screenWidth, q: 90 },
    };

    const params = qualityParams[quality];
    
    // 如果URI支持参数，添加优化参数
    if (uri.includes('?')) {
      return { uri: `${uri}&w=${params.w}&q=${params.q}` };
    } else if (uri.startsWith('http')) {
      return { uri: `${uri}?w=${params.w}&q=${params.q}` };
    }
    
    return source;
  };

  const handleLoad = () => {
    setLoading(false);
    setError(false);
    onLoad?.();
    logger.debug('图片加载成功', 'OptimizedImage');
  };

  const handleError = (err: any) => {
    setLoading(false);
    setError(true);
    onError?.(err);
    logger.warn('图片加载失败', 'OptimizedImage', err);
  };

  const handleRetry = () => {
    setLoading(true);
    setError(false);
    setInView(true);
  };

  // 默认占位符
  const defaultPlaceholder = (
    <View style={[styles.placeholder, { width, height }]}>
      <ActivityIndicator size="small" color={COLORS.primary} />
    </View>
  );

  // 默认错误状态
  const defaultFallback = (
    <View style={[styles.fallback, { width, height }]}>
      <Ionicons name="image-outline" size={24} color={COLORS.gray} />
      <Text style={styles.errorText}>图片加载失败</Text>
      <TouchableOpacity style={styles.retryButton} onPress={handleRetry}>
        <Text style={styles.retryText}>重试</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View ref={viewRef} style={[styles.container, style]}>
      {!inView ? (
        placeholder || defaultPlaceholder
      ) : error ? (
        fallback || defaultFallback
      ) : (
        <>
          {loading && (placeholder || defaultPlaceholder)}
          <Image
            source={getOptimizedSource()}
            style={[
              styles.image,
              { width, height },
              loading && styles.hidden,
            ]}
            resizeMode={resizeMode}
            onLoad={handleLoad}
            onError={handleError}
          />
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  hidden: {
    opacity: 0,
  },
  placeholder: {
    backgroundColor: COLORS.background.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: SPACING.sm,
  },
  fallback: {
    backgroundColor: COLORS.background.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: SPACING.sm,
  },
  errorText: {
    color: COLORS.gray,
    fontSize: 12,
    marginTop: SPACING.xs,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: SPACING.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    backgroundColor: COLORS.primary,
    borderRadius: SPACING.xs,
  },
  retryText: {
    color: COLORS.white,
    fontSize: 12,
  },
});

export default OptimizedImage;
