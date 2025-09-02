// 统一的加载状态组件
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Modal,
  Dimensions,
} from 'react-native';
import { COLORS, FONT_SIZES, SPACING } from '../../constants';

interface LoadingStateProps {
  visible: boolean;
  message?: string;
  overlay?: boolean;
  size?: 'small' | 'large';
  color?: string;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  visible,
  message = '加载中...',
  overlay = false,
  size = 'large',
  color = COLORS.primary,
}) => {
  if (!visible) return null;

  const content = (
    <View style={[styles.container, overlay && styles.overlay]}>
      <View style={styles.loadingBox}>
        <ActivityIndicator size={size} color={color} />
        {message && (
          <Text style={styles.message}>{message}</Text>
        )}
      </View>
    </View>
  );

  if (overlay) {
    return (
      <Modal
        transparent
        visible={visible}
        animationType="fade"
      >
        {content}
      </Modal>
    );
  }

  return content;
};

// 内联加载组件
export const InlineLoading: React.FC<{
  message?: string;
  size?: 'small' | 'large';
  color?: string;
}> = ({
  message = '加载中...',
  size = 'small',
  color = COLORS.primary,
}) => (
  <View style={styles.inlineContainer}>
    <ActivityIndicator size={size} color={color} />
    {message && (
      <Text style={styles.inlineMessage}>{message}</Text>
    )}
  </View>
);

// 页面级加载组件
export const PageLoading: React.FC<{
  message?: string;
}> = ({ message = '加载中...' }) => (
  <View style={styles.pageContainer}>
    <ActivityIndicator size="large" color={COLORS.primary} />
    <Text style={styles.pageMessage}>{message}</Text>
  </View>
);

const { width, height } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    width,
    height,
    zIndex: 9999,
  },
  loadingBox: {
    backgroundColor: COLORS.white,
    padding: SPACING.xl,
    borderRadius: SPACING.md,
    alignItems: 'center',
    minWidth: 120,
  },
  message: {
    marginTop: SPACING.md,
    fontSize: FONT_SIZES.md,
    color: COLORS.text.primary,
    textAlign: 'center',
  },
  inlineContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.md,
  },
  inlineMessage: {
    marginLeft: SPACING.sm,
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
  },
  pageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background.primary,
  },
  pageMessage: {
    marginTop: SPACING.lg,
    fontSize: FONT_SIZES.lg,
    color: COLORS.text.primary,
    textAlign: 'center',
  },
});

export default LoadingState;
