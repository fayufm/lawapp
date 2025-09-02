import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import LoadingSpinner from '../components/common/LoadingSpinner';
import MessageToolbar from '../components/common/MessageToolbar';
import MessageRenderer from '../components/common/MessageRenderer';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS } from '../constants';
import { messageService } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { formatTime } from '../utils';
import { Message, NavigationProps } from '../types';

export default function ChatDetailScreen({ route, navigation }: NavigationProps<'ChatDetail'>) {
  const { chatId, chatName, lawyerId, clientId } = route.params;
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [showToolbar, setShowToolbar] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    loadMessages();
    // 设置导航标题
    navigation.setOptions({ title: chatName });
    
    // 模拟在线状态检测
    const checkOnlineStatus = () => {
      // 随机模拟在线/离线状态，实际应用中应该通过WebSocket或API检测
      const randomOnline = Math.random() > 0.3; // 70%概率在线
      setIsOnline(randomOnline);
    };
    
    // 初始检测
    checkOnlineStatus();
    
    // 每30秒检测一次在线状态
    const statusInterval = setInterval(checkOnlineStatus, 30000);
    
    return () => clearInterval(statusInterval);
  }, []);

  const loadMessages = async () => {
    try {
      setLoading(true);
      const chatMessages = await messageService.getMessages(chatId);
      setMessages(chatMessages);
      // 滚动到底部
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    } catch (error) {
      Alert.alert('错误', '加载消息失败');
      console.error('Load messages error:', error);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim()) return;

    const messageText = newMessage.trim();
    setNewMessage('');
    setSending(true);

    try {
      const message: Omit<Message, 'id' | 'timestamp' | 'read'> = {
        consultationId: chatId,
        senderId: user?.id || '',
        receiverId: user?.userType === 'client' ? lawyerId : clientId,
        content: messageText,
        type: 'text',
        createdAt: new Date(),
      };

      const sentMessage = await messageService.sendMessage(message);
      setMessages(prev => [...prev, sentMessage]);
      
      // 滚动到底部
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    } catch (error) {
      Alert.alert('错误', '发送消息失败');
      console.error('Send message error:', error);
    } finally {
      setSending(false);
    }
  };

  const handleSendLink = async (url: string) => {
    setSending(true);
    try {
      const message: Omit<Message, 'id' | 'timestamp' | 'read'> = {
        consultationId: chatId,
        senderId: user?.id || '',
        receiverId: user?.userType === 'client' ? lawyerId : clientId,
        content: url,
        type: 'link',
        createdAt: new Date(),
        metadata: { url },
      };
      const sentMessage = await messageService.sendMessage(message);
      setMessages(prev => [...prev, sentMessage]);
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    } catch (error) {
      Alert.alert('错误', '发送链接失败');
    } finally {
      setSending(false);
    }
  };

  const handleSendPhoto = async (uri: string, caption?: string) => {
    setSending(true);
    try {
      const message: Omit<Message, 'id' | 'timestamp' | 'read'> = {
        consultationId: chatId,
        senderId: user?.id || '',
        receiverId: user?.userType === 'client' ? lawyerId : clientId,
        content: caption || '发送了一张图片',
        type: 'photo',
        createdAt: new Date(),
        metadata: { url: uri, imageCaption: caption },
      };
      const sentMessage = await messageService.sendMessage(message);
      setMessages(prev => [...prev, sentMessage]);
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    } catch (error) {
      Alert.alert('错误', '发送图片失败');
    } finally {
      setSending(false);
    }
  };

  const handleSendFile = async (uri: string, fileName: string) => {
    setSending(true);
    try {
      const message: Omit<Message, 'id' | 'timestamp' | 'read'> = {
        consultationId: chatId,
        senderId: user?.id || '',
        receiverId: user?.userType === 'client' ? lawyerId : clientId,
        content: `发送了文件: ${fileName}`,
        type: 'document',
        createdAt: new Date(),
        metadata: { url: uri, fileName },
      };
      const sentMessage = await messageService.sendMessage(message);
      setMessages(prev => [...prev, sentMessage]);
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    } catch (error) {
      Alert.alert('错误', '发送文件失败');
    } finally {
      setSending(false);
    }
  };

  const handleSendTransfer = async (amount: number, note: string) => {
    setSending(true);
    try {
      const message: Omit<Message, 'id' | 'timestamp' | 'read'> = {
        consultationId: chatId,
        senderId: user?.id || '',
        receiverId: user?.userType === 'client' ? lawyerId : clientId,
        content: `转账 ¥${amount}${note ? ` - ${note}` : ''}`,
        type: 'transfer',
        createdAt: new Date(),
        metadata: { transferAmount: amount, transferNote: note },
      };
      const sentMessage = await messageService.sendMessage(message);
      setMessages(prev => [...prev, sentMessage]);
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    } catch (error) {
      Alert.alert('错误', '转账失败');
    } finally {
      setSending(false);
    }
  };

  const handleSendGif = async (gifUrl: string) => {
    setSending(true);
    try {
      const message: Omit<Message, 'id' | 'timestamp' | 'read'> = {
        consultationId: chatId,
        senderId: user?.id || '',
        receiverId: user?.userType === 'client' ? lawyerId : clientId,
        content: '发送了一个GIF',
        type: 'gif',
        createdAt: new Date(),
        metadata: { url: gifUrl },
      };
      const sentMessage = await messageService.sendMessage(message);
      setMessages(prev => [...prev, sentMessage]);
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    } catch (error) {
      Alert.alert('错误', '发送GIF失败');
    } finally {
      setSending(false);
    }
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isMyMessage = item.senderId === user?.id;
    
    return (
      <View style={[
        styles.messageContainer,
        isMyMessage ? styles.myMessageContainer : styles.otherMessageContainer
      ]}>
        <View style={[
          styles.messageBubble,
          isMyMessage ? styles.myMessageBubble : styles.otherMessageBubble
        ]}>
          <MessageRenderer message={item} isMyMessage={isMyMessage} />
          <Text style={[
            styles.messageTime,
            isMyMessage ? styles.myMessageTime : styles.otherMessageTime
          ]}>
            {formatTime(item.createdAt)}
          </Text>
        </View>
      </View>
    );
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Ionicons name="arrow-back" size={24} color={COLORS.text.primary} />
      </TouchableOpacity>
      <View style={styles.headerInfo}>
        <Text style={styles.headerTitle}>{chatName}</Text>
        <View style={styles.statusContainer}>
          <View style={[
            styles.statusDot,
            { backgroundColor: isOnline ? COLORS.success : COLORS.text.secondary }
          ]} />
          <Text style={[
            styles.headerSubtitle,
            { color: isOnline ? COLORS.success : COLORS.text.secondary }
          ]}>
            {isOnline ? '在线' : '离线'}
          </Text>
        </View>
      </View>
      <TouchableOpacity style={styles.moreButton}>
        <Ionicons name="ellipsis-vertical" size={24} color={COLORS.text.primary} />
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        {renderHeader()}
        <LoadingSpinner text="加载消息中..." />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {renderHeader()}
      
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        style={styles.messagesList}
        contentContainerStyle={styles.messagesContent}
        showsVerticalScrollIndicator={false}
      />

      <View style={styles.inputContainer}>
        {!isOnline && (
          <View style={styles.offlineNotice}>
            <Ionicons name="information-circle" size={16} color={COLORS.warning} />
            <Text style={styles.offlineText}>对方当前离线</Text>
          </View>
        )}
        <View style={styles.inputWrapper}>
          <TextInput
            placeholder={isOnline ? "输入消息..." : "对方离线，消息将在上线后送达"}
            placeholderTextColor={COLORS.text.placeholder}
            value={newMessage}
            onChangeText={setNewMessage}
            style={[
              styles.messageInput,
              !isOnline && styles.messageInputDisabled
            ]}
            multiline={false}
            maxLength={500}
            editable={isOnline}
          />
          <TouchableOpacity
            style={styles.attachButton}
            onPress={() => setShowToolbar(true)}
          >
            <Ionicons name="add" size={20} color={COLORS.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.sendIconButton,
              (!newMessage.trim() || sending || !isOnline) && styles.sendIconButtonDisabled
            ]}
            onPress={sendMessage}
            disabled={!newMessage.trim() || sending || !isOnline}
          >
            {sending ? (
              <Ionicons name="hourglass" size={20} color={COLORS.text.secondary} />
            ) : (
              <Ionicons 
                name="send" 
                size={20} 
                color={(!newMessage.trim() || !isOnline) ? COLORS.text.secondary : COLORS.primary} 
              />
            )}
          </TouchableOpacity>
        </View>
      </View>

      <MessageToolbar
        visible={showToolbar}
        onClose={() => setShowToolbar(false)}
        onSendLink={handleSendLink}
        onSendPhoto={handleSendPhoto}
        onSendFile={handleSendFile}
        onSendTransfer={handleSendTransfer}
        onSendGif={handleSendGif}
      />
    </KeyboardAvoidingView>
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
    paddingTop: 50,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
    backgroundColor: COLORS.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border.light,
  },
  backButton: {
    marginRight: SPACING.md,
  },
  headerInfo: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text.primary,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  headerSubtitle: {
    fontSize: FONT_SIZES.sm,
  },
  moreButton: {
    marginLeft: SPACING.md,
  },
  messagesList: {
    flex: 1,
  },
  messagesContent: {
    paddingVertical: SPACING.md,
  },
  messageContainer: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  myMessageContainer: {
    alignItems: 'flex-end',
  },
  otherMessageContainer: {
    alignItems: 'flex-start',
  },
  messageBubble: {
    maxWidth: '80%',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.lg,
  },
  myMessageBubble: {
    backgroundColor: COLORS.primary,
  },
  otherMessageBubble: {
    backgroundColor: COLORS.background.primary,
    borderWidth: 1,
    borderColor: COLORS.border.light,
  },
  messageText: {
    fontSize: FONT_SIZES.md,
    lineHeight: FONT_SIZES.md + 2,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  myMessageText: {
    color: COLORS.background.primary,
  },
  otherMessageText: {
    color: COLORS.text.primary,
  },
  messageTime: {
    fontSize: FONT_SIZES.xs,
    marginTop: SPACING.xs,
  },
  myMessageTime: {
    color: COLORS.background.primary + 'CC',
  },
  otherMessageTime: {
    color: COLORS.text.secondary,
  },
  inputContainer: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.background.primary,
    borderTopWidth: 1,
    borderTopColor: COLORS.border.light,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  messageInput: {
    flex: 1,
    height: 40,
    backgroundColor: COLORS.background.secondary,
    borderWidth: 1,
    borderColor: COLORS.border.light,
    borderRadius: BORDER_RADIUS.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    fontSize: FONT_SIZES.md,
    color: COLORS.text.primary,
    marginRight: SPACING.sm,
  },
  attachButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.background.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.sm,
  },
  sendIconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.background.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendIconButtonDisabled: {
    backgroundColor: COLORS.background.card,
  },
  offlineNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.sm,
    paddingHorizontal: SPACING.sm,
  },
  offlineText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.warning,
    marginLeft: SPACING.xs,
  },
  messageInputDisabled: {
    backgroundColor: COLORS.background.card,
    opacity: 0.6,
  },
});
