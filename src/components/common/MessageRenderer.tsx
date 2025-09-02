import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Linking,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS } from '../../constants';
import { Message } from '../../types';

interface MessageRendererProps {
  message: Message;
  isMyMessage: boolean;
}

const MessageRenderer: React.FC<MessageRendererProps> = ({
  message,
  isMyMessage,
}) => {
  const handleLinkPress = async (url: string) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('错误', '无法打开此链接');
      }
    } catch (error) {
      Alert.alert('错误', '打开链接失败');
    }
  };

  const renderContent = () => {
    switch (message.type) {
      case 'text':
        return (
          <Text style={[
            styles.messageText,
            isMyMessage ? styles.myMessageText : styles.otherMessageText
          ]}>
            {message.content}
          </Text>
        );

      case 'link':
        return (
          <TouchableOpacity
            onPress={() => handleLinkPress(message.metadata?.url || message.content)}
            style={styles.linkContainer}
          >
            <Ionicons name="link" size={16} color={COLORS.primary} />
            <Text style={[
              styles.linkText,
              isMyMessage ? styles.myLinkText : styles.otherLinkText
            ]}>
              {message.content}
            </Text>
          </TouchableOpacity>
        );

      case 'photo':
        return (
          <View style={styles.photoContainer}>
            {message.metadata?.url && (
              <Image
                source={{ uri: message.metadata.url }}
                style={styles.photoImage}
                resizeMode="cover"
              />
            )}
            {message.metadata?.imageCaption && (
              <Text style={[
                styles.photoCaption,
                isMyMessage ? styles.myMessageText : styles.otherMessageText
              ]}>
                {message.metadata.imageCaption}
              </Text>
            )}
          </View>
        );

      case 'gif':
        return (
          <View style={styles.gifContainer}>
            {message.metadata?.url && (
              <Image
                source={{ uri: message.metadata.url }}
                style={styles.gifImage}
                resizeMode="contain"
              />
            )}
            <Text style={[
              styles.gifLabel,
              isMyMessage ? styles.myMessageText : styles.otherMessageText
            ]}>
              GIF
            </Text>
          </View>
        );

      case 'document':
        return (
          <View style={styles.documentContainer}>
            <Ionicons name="document" size={24} color={COLORS.primary} />
            <View style={styles.documentInfo}>
              <Text style={[
                styles.documentName,
                isMyMessage ? styles.myMessageText : styles.otherMessageText
              ]}>
                {message.metadata?.fileName || '文档'}
              </Text>
              {message.metadata?.fileSize && (
                <Text style={styles.documentSize}>
                  {(message.metadata.fileSize / 1024).toFixed(1)} KB
                </Text>
              )}
            </View>
          </View>
        );

      case 'transfer':
        return (
          <View style={styles.transferContainer}>
            <View style={styles.transferHeader}>
              <Ionicons name="card" size={20} color={COLORS.success} />
              <Text style={styles.transferTitle}>转账</Text>
            </View>
            <Text style={styles.transferAmount}>
              ¥{message.metadata?.transferAmount || 0}
            </Text>
            {message.metadata?.transferNote && (
              <Text style={styles.transferNote}>
                {message.metadata.transferNote}
              </Text>
            )}
          </View>
        );

      default:
        return (
          <Text style={[
            styles.messageText,
            isMyMessage ? styles.myMessageText : styles.otherMessageText
          ]}>
            {message.content}
          </Text>
        );
    }
  };

  return (
    <View style={styles.contentContainer}>
      {renderContent()}
    </View>
  );
};

export default MessageRenderer;

const styles = StyleSheet.create({
  contentContainer: {
    alignSelf: 'flex-start',
  },
  messageText: {
    fontSize: FONT_SIZES.md,
    lineHeight: FONT_SIZES.md + 2,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  myMessageText: {
    color: COLORS.white,
  },
  otherMessageText: {
    color: COLORS.text.primary,
  },
  linkContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.sm,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: BORDER_RADIUS.sm,
  },
  linkText: {
    fontSize: FONT_SIZES.md,
    marginLeft: SPACING.xs,
    textDecorationLine: 'underline',
  },
  myLinkText: {
    color: COLORS.white,
  },
  otherLinkText: {
    color: COLORS.primary,
  },
  photoContainer: {
    maxWidth: 200,
  },
  photoImage: {
    width: 200,
    height: 150,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.xs,
  },
  photoCaption: {
    fontSize: FONT_SIZES.sm,
    fontStyle: 'italic',
  },
  gifContainer: {
    alignItems: 'center',
    maxWidth: 200,
  },
  gifImage: {
    width: 200,
    height: 150,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.xs,
  },
  gifLabel: {
    fontSize: FONT_SIZES.xs,
    opacity: 0.7,
  },
  documentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.sm,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: BORDER_RADIUS.sm,
    minWidth: 150,
  },
  documentInfo: {
    marginLeft: SPACING.sm,
    flex: 1,
  },
  documentName: {
    fontSize: FONT_SIZES.md,
    fontWeight: 'bold',
  },
  documentSize: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.text.secondary,
    marginTop: SPACING.xs,
  },
  transferContainer: {
    padding: SPACING.md,
    backgroundColor: COLORS.background.card,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.success,
    minWidth: 150,
  },
  transferHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  transferTitle: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.success,
    marginLeft: SPACING.xs,
    fontWeight: 'bold',
  },
  transferAmount: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.success,
    textAlign: 'center',
    marginBottom: SPACING.xs,
  },
  transferNote: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});
