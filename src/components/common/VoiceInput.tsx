import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Modal,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSpeechToText } from '../../hooks/useSpeechToText';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS } from '../../constants';
import { logger } from '../../utils/logger';

const { width: screenWidth } = Dimensions.get('window');

interface VoiceInputProps {
  onTranscript: (text: string) => void;
  placeholder?: string;
  language?: string;
  style?: any;
  disabled?: boolean;
}

const VoiceInput: React.FC<VoiceInputProps> = ({
  onTranscript,
  placeholder = '点击麦克风开始语音输入',
  language = 'zh-CN',
  style,
  disabled = false,
}) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [pulseAnim] = useState(new Animated.Value(1));
  const [waveAnim] = useState(new Animated.Value(0));

  const {
    isRecording,
    isProcessing,
    transcript,
    error,
    startRecording,
    stopRecording,
    clearTranscript,
    hasPermission,
  } = useSpeechToText({ language });

  // 脉冲动画
  useEffect(() => {
    if (isRecording) {
      const pulseAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      );
      pulseAnimation.start();
      return () => pulseAnimation.stop();
    }
  }, [isRecording, pulseAnim]);

  // 波浪动画
  useEffect(() => {
    if (isRecording) {
      const waveAnimation = Animated.loop(
        Animated.timing(waveAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        })
      );
      waveAnimation.start();
      return () => waveAnimation.stop();
    } else {
      waveAnim.setValue(0);
    }
  }, [isRecording, waveAnim]);

  // 处理转录结果
  useEffect(() => {
    if (transcript && !isRecording && !isProcessing) {
      onTranscript(transcript);
      setModalVisible(false);
      clearTranscript();
      logger.info('Voice input completed', transcript);
    }
  }, [transcript, isRecording, isProcessing, onTranscript, clearTranscript]);

  // 处理错误
  useEffect(() => {
    if (error) {
      logger.error('Voice input error:', error);
      setModalVisible(false);
    }
  }, [error]);

  const handleVoicePress = async () => {
    if (disabled) return;

    if (!hasPermission) {
      logger.warn('Voice input permission not granted');
      return;
    }

    setModalVisible(true);
    clearTranscript();
    await startRecording();
  };

  const handleStopRecording = async () => {
    await stopRecording();
  };

  const handleCancel = () => {
    if (isRecording) {
      stopRecording();
    }
    setModalVisible(false);
    clearTranscript();
  };

  const renderVoiceButton = () => (
    <TouchableOpacity
      style={[styles.voiceButton, style, disabled && styles.disabled]}
      onPress={handleVoicePress}
      disabled={disabled || !hasPermission}
    >
      <Ionicons
        name="mic"
        size={24}
        color={disabled ? COLORS.text.disabled : COLORS.primary}
      />
    </TouchableOpacity>
  );

  const renderVoiceModal = () => (
    <Modal
      visible={modalVisible}
      transparent
      animationType="fade"
      onRequestClose={handleCancel}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          {/* 标题 */}
          <Text style={styles.modalTitle}>
            {isRecording ? '正在录音...' : isProcessing ? '正在识别...' : '语音输入'}
          </Text>

          {/* 录音动画区域 */}
          <View style={styles.recordingArea}>
            {isRecording && (
              <>
                {/* 脉冲圆圈 */}
                <Animated.View
                  style={[
                    styles.pulseCircle,
                    {
                      transform: [{ scale: pulseAnim }],
                    },
                  ]}
                />
                
                {/* 波浪效果 */}
                <Animated.View
                  style={[
                    styles.waveCircle,
                    {
                      opacity: waveAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.3, 0],
                      }),
                      transform: [
                        {
                          scale: waveAnim.interpolate({
                            inputRange: [0, 1],
                            outputRange: [1, 2],
                          }),
                        },
                      ],
                    },
                  ]}
                />
              </>
            )}

            {/* 麦克风图标 */}
            <View style={styles.microphoneContainer}>
              <Ionicons
                name={isRecording ? 'mic' : isProcessing ? 'hourglass' : 'mic-outline'}
                size={48}
                color={isRecording ? COLORS.error : COLORS.primary}
              />
            </View>
          </View>

          {/* 状态文本 */}
          <Text style={styles.statusText}>
            {isRecording
              ? '请说话，点击停止按钮结束录音'
              : isProcessing
              ? '正在识别您的语音...'
              : error
              ? error
              : '准备开始录音'}
          </Text>

          {/* 转录预览 */}
          {transcript && (
            <View style={styles.transcriptPreview}>
              <Text style={styles.transcriptText}>{transcript}</Text>
            </View>
          )}

          {/* 按钮区域 */}
          <View style={styles.buttonContainer}>
            {isRecording ? (
              <TouchableOpacity
                style={[styles.actionButton, styles.stopButton]}
                onPress={handleStopRecording}
              >
                <Ionicons name="stop" size={24} color={COLORS.background.primary} />
                <Text style={styles.stopButtonText}>停止录音</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={[styles.actionButton, styles.cancelButton]}
                onPress={handleCancel}
              >
                <Text style={styles.cancelButtonText}>取消</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );

  return (
    <>
      {renderVoiceButton()}
      {renderVoiceModal()}
    </>
  );
};

const styles = StyleSheet.create({
  voiceButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.background.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border.light,
  },
  disabled: {
    opacity: 0.5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: screenWidth * 0.85,
    backgroundColor: COLORS.background.primary,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.xl,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text.primary,
    marginBottom: SPACING.xl,
  },
  recordingArea: {
    width: 200,
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  pulseCircle: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: COLORS.primary,
    opacity: 0.3,
  },
  waveCircle: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  microphoneContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.background.primary,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  statusText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text.secondary,
    textAlign: 'center',
    marginBottom: SPACING.lg,
    lineHeight: 22,
  },
  transcriptPreview: {
    backgroundColor: COLORS.background.secondary,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.lg,
    width: '100%',
  },
  transcriptText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text.primary,
    textAlign: 'center',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    width: '100%',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    minWidth: 120,
    justifyContent: 'center',
  },
  stopButton: {
    backgroundColor: COLORS.error,
  },
  stopButtonText: {
    color: COLORS.background.primary,
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    marginLeft: SPACING.sm,
  },
  cancelButton: {
    backgroundColor: COLORS.background.secondary,
    borderWidth: 1,
    borderColor: COLORS.border.light,
  },
  cancelButtonText: {
    color: COLORS.text.primary,
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
  },
});

export default VoiceInput;
