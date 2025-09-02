import React, { useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
} from 'react-native';
import { PanGestureHandler, State, PanGestureHandlerGestureEvent } from 'react-native-gesture-handler';
import { COLORS, SPACING, BORDER_RADIUS } from '../../constants';

interface SwipeableCardProps {
  children: React.ReactNode;
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  leftAction?: {
    color: string;
    icon: React.ReactNode;
    text: string;
  };
  rightAction?: {
    color: string;
    icon: React.ReactNode;
    text: string;
  };
  style?: any;
}

export const SwipeableCard: React.FC<SwipeableCardProps> = ({
  children,
  onSwipeLeft,
  onSwipeRight,
  leftAction,
  rightAction,
  style,
}) => {
  const translateX = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(1)).current;

  const onGestureEvent = Animated.event(
    [{ nativeEvent: { translationX: translateX } }],
    { useNativeDriver: true }
  );

  const onHandlerStateChange = (event: PanGestureHandlerGestureEvent) => {
    if (event.nativeEvent.state === State.END) {
      const { translationX } = event.nativeEvent;
      
      if (translationX > 100 && onSwipeRight) {
        // 向右滑动
        Animated.parallel([
          Animated.timing(translateX, {
            toValue: 300,
            duration: 200,
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 0,
            duration: 200,
            useNativeDriver: true,
          }),
        ]).start(() => {
          onSwipeRight();
          // 重置动画
          translateX.setValue(0);
          opacity.setValue(1);
        });
      } else if (translationX < -100 && onSwipeLeft) {
        // 向左滑动
        Animated.parallel([
          Animated.timing(translateX, {
            toValue: -300,
            duration: 200,
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 0,
            duration: 200,
            useNativeDriver: true,
          }),
        ]).start(() => {
          onSwipeLeft();
          // 重置动画
          translateX.setValue(0);
          opacity.setValue(1);
        });
      } else {
        // 回弹
        Animated.spring(translateX, {
          toValue: 0,
          useNativeDriver: true,
        }).start();
      }
    }
  };

  return (
    <View style={styles.container}>
      {/* 左侧动作背景 */}
      {rightAction && (
        <Animated.View
          style={[
            styles.actionBackground,
            { backgroundColor: rightAction.color },
            {
              opacity: translateX.interpolate({
                inputRange: [0, 100],
                outputRange: [0, 1],
                extrapolate: 'clamp',
              }),
            },
          ]}
        >
          <View style={styles.actionContent}>
            {rightAction.icon}
            <Text style={styles.actionText}>{rightAction.text}</Text>
          </View>
        </Animated.View>
      )}

      {/* 右侧动作背景 */}
      {leftAction && (
        <Animated.View
          style={[
            styles.actionBackground,
            { backgroundColor: leftAction.color },
            {
              opacity: translateX.interpolate({
                inputRange: [-100, 0],
                outputRange: [1, 0],
                extrapolate: 'clamp',
              }),
            },
          ]}
        >
          <View style={[styles.actionContent, styles.rightAction]}>
            {leftAction.icon}
            <Text style={styles.actionText}>{leftAction.text}</Text>
          </View>
        </Animated.View>
      )}

      {/* 卡片内容 */}
      <PanGestureHandler
        onGestureEvent={onGestureEvent}
        onHandlerStateChange={onHandlerStateChange}
      >
        <Animated.View
          style={[
            styles.card,
            style,
            {
              transform: [{ translateX }],
              opacity,
            },
          ]}
        >
          {children}
        </Animated.View>
      </PanGestureHandler>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  actionBackground: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    justifyContent: 'center',
    paddingHorizontal: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
  },
  actionContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  rightAction: {
    alignSelf: 'flex-end',
  },
  actionText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '600',
    marginTop: SPACING.xs,
  },
  card: {
    backgroundColor: COLORS.background.card,
    borderRadius: BORDER_RADIUS.md,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
});
