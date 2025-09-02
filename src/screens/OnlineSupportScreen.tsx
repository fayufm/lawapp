import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS } from '../constants';
import Card from '../components/common/Card';
import ImagePickerModal from '../components/common/ImagePickerModal';
import { formatTime } from '../utils';
import { useToast } from '../contexts/ToastContext';
import { PermissionManager } from '../utils/permissionManager';

interface Message {
  id: string;
  text: string;
  timestamp: Date;
  isUser: boolean;
  imageUri?: string;
}

interface SupportSession {
  id: string;
  userId: string;
  status: 'active' | 'waiting' | 'closed';
  startTime: Date;
  endTime?: Date;
  supportAgentId?: string;
  supportAgentName?: string;
  messages: Message[];
  category: 'technical' | 'legal' | 'billing' | 'general';
  priority: 'low' | 'normal' | 'high';
}

export default function OnlineSupportScreen({ navigation }: any) {
  const { showToast } = useToast();
  const [session, setSession] = useState<SupportSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isImagePickerVisible, setIsImagePickerVisible] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);

  const MOCK_SESSION: SupportSession = {
    id: 'support_001',
    userId: 'user1',
    status: 'active',
    startTime: new Date(),
    supportAgentId: 'agent_001',
    supportAgentName: '客服小王',
    category: 'general',
    priority: 'normal',
    messages: [
      {
        id: '1',
        text: '欢迎使用在线客服！我是客服小王，很高兴为您服务。请问有什么可以帮助您的吗？',
        timestamp: new Date(Date.now() - 60000),
        isUser: false,
      }
    ]
  };

  useEffect(() => {
    initializeSession();
  }, []);

  const initializeSession = async () => {
    try {
      setLoading(true);
      await new Promise(resolve => setTimeout(resolve, 1000));
      setSession(MOCK_SESSION);
    } catch (error) {
      showToast('初始化客服会话失败', 'error');
      console.error('Initialize support session error:', error);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = (text?: string, imageUri?: string) => {
    const messageText = text || inputText.trim();
    if (messageText || imageUri) {
      const newMessage: Message = {
        id: Date.now().toString(),
        text: messageText,
        timestamp: new Date(),
        isUser: true,
        imageUri,
      };
      
      setSession(prev => prev ? {
        ...prev,
        messages: [...prev.messages, newMessage]
      } : null);
      setInputText('');
      
      setTimeout(() => {
        const reply: Message = {
          id: (Date.now() + 1).toString(),
          text: imageUri ? '我已收到您发送的图片，正在为您分析...' : '感谢您的咨询，我们的专业律师会尽快为您解答。',
          timestamp: new Date(),
          isUser: false,
        };
        setSession(prev => prev ? {
          ...prev,
          messages: [...prev.messages, reply]
        } : null);
      }, 1000);
    }
  };

  if (loading) {
    return <View />;
  }

  if (!session) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>无法连接到客服</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={initializeSession}
        >
          <Text style={styles.retryButtonText}>重试</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        ref={scrollViewRef}
        style={styles.messagesList}
        contentContainerStyle={styles.messagesContent}
        onContentSizeChange={() => scrollViewRef.current?.scrollToEnd()}
        showsVerticalScrollIndicator={false}
      >
        {session.messages.map(message => (
          <View key={message.id} style={[
            styles.messageContainer,
            message.isUser ? styles.userMessage : styles.systemMessage
          ]}>
            {message.imageUri && (
              <View style={styles.imageContainer}>
                <Text style={styles.imagePlaceholder}>📷 图片</Text>
              </View>
            )}
            {message.text && (
              <Text style={[
                styles.messageText,
                message.isUser ? styles.userMessageText : styles.systemMessageText
              ]}>
                {message.text}
              </Text>
            )}
            <Text style={[
              styles.messageTime,
              message.isUser ? styles.userMessageTime : styles.systemMessageTime
            ]}>
              {formatTime(message.timestamp)}
            </Text>
          </View>
        ))}
      </ScrollView>

      {session.status === 'active' && (
        <View style={styles.inputContainer}>
          <TouchableOpacity
            style={styles.attachButton}
            onPress={() => setIsImagePickerVisible(true)}
          >
            <Ionicons name="attach" size={20} color={COLORS.text.secondary} />
          </TouchableOpacity>
          <TextInput
            style={styles.textInput}
            value={inputText}
            onChangeText={setInputText}
            placeholder="请输入您的问题..."
            placeholderTextColor={COLORS.text.placeholder}
            multiline
            maxLength={500}
          />
          <TouchableOpacity
            style={[
              styles.sendButton,
              inputText.trim() ? styles.sendButtonActive : styles.sendButtonInactive
            ]}
            onPress={() => sendMessage()}
            disabled={!inputText.trim()}
          >
            <Ionicons 
              name="send" 
              size={20} 
              color={inputText.trim() ? COLORS.white : COLORS.text.disabled} 
            />
          </TouchableOpacity>
        </View>
      )}

      {session.status === 'closed' && (
        <View style={styles.closedContainer}>
          <Text style={styles.closedText}>会话已结束</Text>
          <Text style={styles.closedTime}>
            结束时间: {session.endTime?.toLocaleString('zh-CN')}
          </Text>
        </View>
      )}
      
      {/* Image Picker Modal */}
      <ImagePickerModal
        visible={isImagePickerVisible}
        onClose={() => setIsImagePickerVisible(false)}
        onTakePhoto={async () => {
          setIsImagePickerVisible(false);
          const uri = await PermissionManager.takePhoto();
          if (uri) {
            sendMessage('', uri);
          }
        }}
        onPickFromLibrary={async () => {
          setIsImagePickerVisible(false);
          const uri = await PermissionManager.pickImage();
          if (uri) {
            sendMessage('', uri);
          }
        }}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background.primary,
  },
  messagesList: {
    flex: 1,
  },
  messagesContent: {
    padding: SPACING.md,
  },
  messageContainer: {
    marginVertical: SPACING.xs,
    maxWidth: '80%',
  },
  userMessage: {
    alignSelf: 'flex-end',
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
  },
  systemMessage: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.background.card,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
  },
  messageText: {
    fontSize: FONT_SIZES.md,
  },
  userMessageText: {
    color: COLORS.white,
  },
  systemMessageText: {
    color: COLORS.text.primary,
  },
  messageTime: {
    fontSize: FONT_SIZES.xs,
    marginTop: SPACING.xs,
  },
  userMessageTime: {
    color: COLORS.white + '80',
  },
  systemMessageTime: {
    color: COLORS.text.secondary,
  },
  sendButtonActive: {
    backgroundColor: COLORS.primary,
  },
  sendButtonInactive: {
    backgroundColor: COLORS.background.secondary,
  },
  closedContainer: {
    padding: SPACING.lg,
    backgroundColor: COLORS.background.card,
    alignItems: 'center',
  },
  closedText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text.secondary,
  },
  closedTime: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.disabled,
    marginTop: SPACING.xs,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  errorText: {
    fontSize: FONT_SIZES.lg,
    color: COLORS.text.primary,
    marginBottom: SPACING.md,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.background.card,
    borderTopWidth: 1,
    borderTopColor: COLORS.border.light,
  },
  attachButton: {
    padding: SPACING.sm,
    marginRight: SPACING.xs,
    alignSelf: 'flex-end',
  },
  imageContainer: {
    backgroundColor: COLORS.background.secondary,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.xs,
  },
  imagePlaceholder: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text.secondary,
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
    backgroundColor: COLORS.background.primary,
    maxHeight: 100,
    marginRight: SPACING.sm,
  },
  sendButton: {
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: COLORS.background.secondary,
  },
  retryButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
  },
  retryButtonText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
  },
});
