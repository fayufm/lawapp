import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  Alert,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NavigationProps } from '../types/navigation';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS } from '../constants';
import { useTheme } from '../contexts/ThemeContext';

const { width } = Dimensions.get('window');

export default function LawyerAttachmentsScreen({ route, navigation }: NavigationProps<'LawyerAttachments'>) {
  const { lawyerId, lawyerName, attachments } = route.params;
  const { colors } = useTheme();
  const styles = createStyles(colors);

  const openAttachment = async (attachment: any) => {
    if (attachment.fileType === 'pdf') {
      // 对于PDF文件，尝试用系统默认应用打开
      try {
        const canOpen = await Linking.canOpenURL(attachment.fileUri);
        if (canOpen) {
          await Linking.openURL(attachment.fileUri);
        } else {
          Alert.alert('提示', 'PDF文件预览不可用，请联系律师获取文件');
        }
      } catch (error) {
        Alert.alert('提示', '无法打开PDF文件，请确保设备上安装了PDF阅读器');
      }
    } else {
      // 对于图片，显示提示信息
      Alert.alert(
        '查看图片',
        '图片已在下方显示，点击图片可放大查看',
        [{ text: '确定' }]
      );
    }
  };

  const renderAttachment = (attachment: any, index: number) => {
    const isImage = attachment.fileType === 'image';
    
    return (
      <View key={attachment.id} style={styles.attachmentCard}>
        <View style={styles.attachmentHeader}>
          <View style={styles.attachmentInfo}>
            <Ionicons 
              name={isImage ? 'image-outline' : 'document-outline'} 
              size={24} 
              color={colors.primary} 
            />
            <View style={styles.attachmentDetails}>
              <Text style={styles.attachmentName}>{attachment.fileName}</Text>
              <Text style={styles.attachmentType}>
                {isImage ? '图片文件' : 'PDF文档'}
              </Text>
            </View>
          </View>
          
          <TouchableOpacity 
            style={styles.openButton}
            onPress={() => openAttachment(attachment)}
          >
            <Text style={styles.openButtonText}>
              {isImage ? '查看' : '打开'}
            </Text>
          </TouchableOpacity>
        </View>

        {isImage && (
          <TouchableOpacity 
            style={styles.imageContainer}
            onPress={() => openAttachment(attachment)}
          >
            <Image 
              source={{ uri: attachment.fileUri }} 
              style={styles.attachmentImage}
              resizeMode="cover"
              onError={() => {
                console.warn('Image failed to load:', attachment.fileUri);
              }}
            />
            <View style={styles.imageOverlay}>
              <Ionicons name="expand-outline" size={24} color="white" />
            </View>
          </TouchableOpacity>
        )}

        {attachment.description && (
          <Text style={styles.attachmentDescription}>
            {attachment.description}
          </Text>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{lawyerName}的详细资料</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.introSection}>
          <Text style={styles.introTitle}>专业资料</Text>
          <Text style={styles.introText}>
            以下是{lawyerName}律师提供的专业资质、案例展示等详细资料
          </Text>
        </View>

        {attachments.map((attachment, index) => renderAttachment(attachment, index))}

        {attachments.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="folder-open-outline" size={64} color={colors.text.secondary} />
            <Text style={styles.emptyText}>暂无附件资料</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const createStyles = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.secondary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 50,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  backButton: {
    marginRight: SPACING.md,
  },
  headerTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: colors.text.primary,
    flex: 1,
  },
  content: {
    flex: 1,
    padding: SPACING.lg,
  },
  introSection: {
    marginBottom: SPACING.xl,
  },
  introTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: colors.text.primary,
    marginBottom: SPACING.sm,
  },
  introText: {
    fontSize: FONT_SIZES.md,
    color: colors.text.secondary,
    lineHeight: 22,
  },
  attachmentCard: {
    backgroundColor: colors.background.primary,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  attachmentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  attachmentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  attachmentDetails: {
    marginLeft: SPACING.md,
    flex: 1,
  },
  attachmentName: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 2,
  },
  attachmentType: {
    fontSize: FONT_SIZES.sm,
    color: colors.text.secondary,
  },
  openButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
  },
  openButtonText: {
    fontSize: FONT_SIZES.sm,
    color: colors.background.primary,
    fontWeight: '600',
  },
  imageContainer: {
    borderRadius: BORDER_RADIUS.md,
    overflow: 'hidden',
    marginBottom: SPACING.sm,
  },
  attachmentImage: {
    width: '100%',
    height: 200,
    backgroundColor: colors.background.secondary,
  },
  imageOverlay: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: 20,
    padding: 8,
  },
  attachmentDescription: {
    fontSize: FONT_SIZES.sm,
    color: colors.text.secondary,
    lineHeight: 20,
    marginTop: SPACING.sm,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xxxl,
  },
  emptyText: {
    fontSize: FONT_SIZES.md,
    color: colors.text.secondary,
    marginTop: SPACING.md,
  },
});
