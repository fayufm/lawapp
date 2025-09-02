import { useState, useEffect, useCallback } from 'react';
import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system';
import { Platform } from 'react-native';
import { logger } from '../utils/logger';

export interface SpeechToTextOptions {
  language?: string;
  continuous?: boolean;
  interimResults?: boolean;
  maxAlternatives?: number;
}

export interface SpeechToTextResult {
  transcript: string;
  confidence: number;
  isFinal: boolean;
}

export interface UseSpeechToTextReturn {
  isRecording: boolean;
  isProcessing: boolean;
  transcript: string;
  error: string | null;
  startRecording: () => Promise<void>;
  stopRecording: () => Promise<void>;
  clearTranscript: () => void;
  hasPermission: boolean;
}

export const useSpeechToText = (options: SpeechToTextOptions = {}): UseSpeechToTextReturn => {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [hasPermission, setHasPermission] = useState(false);

  const {
    language = 'zh-CN',
    continuous = false,
    interimResults = true,
    maxAlternatives = 1
  } = options;

  // 检查和请求权限
  useEffect(() => {
    checkPermissions();
  }, []);

  const checkPermissions = async () => {
    try {
      const { status } = await Audio.requestPermissionsAsync();
      setHasPermission(status === 'granted');
      
      if (status !== 'granted') {
        setError('需要麦克风权限才能使用语音输入功能');
        logger.warn('Speech-to-text permission denied');
      }
    } catch (err) {
      logger.error('Error checking audio permissions:', String(err));
      setError('检查权限时出错');
    }
  };

  // 开始录音
  const startRecording = useCallback(async () => {
    if (!hasPermission) {
      await checkPermissions();
      return;
    }

    try {
      setError(null);
      setIsRecording(true);
      
      // 配置音频模式
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      // 创建录音实例
      const { recording: newRecording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );

      setRecording(newRecording);
      logger.info('Speech recording started');
    } catch (err) {
      logger.error('Failed to start recording:', String(err));
      setError('开始录音失败');
      setIsRecording(false);
    }
  }, [hasPermission]);

  // 停止录音并转换为文本
  const stopRecording = useCallback(async () => {
    if (!recording) return;

    try {
      setIsRecording(false);
      setIsProcessing(true);
      
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      
      if (uri) {
        // 转换音频为文本
        const result = await convertSpeechToText(uri);
        setTranscript(result.transcript);
        logger.info('Speech-to-text conversion completed', result.transcript);
      }
      
      setRecording(null);
    } catch (err) {
      logger.error('Failed to stop recording:', String(err));
      setError('停止录音失败');
    } finally {
      setIsProcessing(false);
    }
  }, [recording]);

  // 转换语音为文本（模拟实现，实际应用中需要集成真实的语音识别服务）
  const convertSpeechToText = async (audioUri: string): Promise<SpeechToTextResult> => {
    try {
      // 模拟API调用延迟
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // 模拟结果（实际应用中应该发送音频文件到语音识别服务）
      const mockTranscripts = [
        '我想咨询一下劳动合同的问题',
        '请帮我找一位专业的房产律师',
        '关于离婚财产分割有什么法律规定',
        '公司拖欠工资应该怎么办',
        '交通事故理赔流程是什么'
      ];
      
      const randomTranscript = mockTranscripts[Math.floor(Math.random() * mockTranscripts.length)];
      
      return {
        transcript: randomTranscript,
        confidence: 0.95,
        isFinal: true
      };
    } catch (err) {
      logger.error('Speech-to-text conversion failed:', String(err));
      throw new Error('语音转文本失败');
    }
  };

  // 清除转录结果
  const clearTranscript = useCallback(() => {
    setTranscript('');
    setError(null);
  }, []);

  // 清理资源
  useEffect(() => {
    return () => {
      if (recording) {
        recording.stopAndUnloadAsync();
      }
    };
  }, [recording]);

  return {
    isRecording,
    isProcessing,
    transcript,
    error,
    startRecording,
    stopRecording,
    clearTranscript,
    hasPermission,
  };
};
