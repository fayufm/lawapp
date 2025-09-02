import { Alert } from 'react-native';
import { LawyerAttachment } from '../types';

/**
 * 验证文件类型是否支持
 */
export const validateFileType = (fileName: string): 'pdf' | 'image' | null => {
  const extension = fileName.toLowerCase().split('.').pop();
  
  if (extension === 'pdf') {
    return 'pdf';
  }
  
  if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(extension || '')) {
    return 'image';
  }
  
  return null;
};

/**
 * 验证文件大小（以字节为单位）
 */
export const validateFileSize = (size: number, maxSizeMB: number = 10): boolean => {
  const maxSizeBytes = maxSizeMB * 1024 * 1024;
  return size <= maxSizeBytes;
};

/**
 * 格式化文件大小显示
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * 创建附件对象
 */
export const createAttachment = (
  fileName: string,
  fileUri: string,
  fileType: 'pdf' | 'image',
  description?: string
): LawyerAttachment => {
  return {
    id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
    fileName,
    fileType,
    fileUri,
    uploadedAt: new Date(),
    description: description || ''
  };
};

/**
 * 验证附件数组的完整性
 */
export const validateAttachments = (attachments: LawyerAttachment[]): boolean => {
  if (!Array.isArray(attachments)) {
    return false;
  }
  
  return attachments.every(attachment => 
    attachment.id &&
    attachment.fileName &&
    attachment.fileType &&
    attachment.fileUri &&
    attachment.uploadedAt
  );
};

/**
 * 获取附件的显示图标
 */
export const getAttachmentIcon = (fileType: 'pdf' | 'image'): string => {
  switch (fileType) {
    case 'pdf':
      return 'document-text-outline';
    case 'image':
      return 'image-outline';
    default:
      return 'document-outline';
  }
};

/**
 * 处理附件上传错误
 */
export const handleAttachmentError = (error: any, type: 'pdf' | 'image') => {
  console.error(`${type} attachment error:`, error);
  
  const errorMessage = type === 'pdf' 
    ? '文件选择失败，请确保已安装相关依赖'
    : '图片选择失败，请确保已安装相关依赖';
    
  Alert.alert('错误', errorMessage);
};

/**
 * 检查是否有权限访问媒体库
 */
export const checkMediaLibraryPermission = async (): Promise<boolean> => {
  try {
    const { requestMediaLibraryPermissionsAsync } = await import('expo-image-picker');
    const { status } = await requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('提示', '需要相册权限才能选择图片');
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Permission check error:', error);
    return false;
  }
};

/**
 * 安全地动态导入文档选择器
 */
export const safeDocumentPicker = async () => {
  try {
    return await import('expo-document-picker');
  } catch (error) {
    console.error('DocumentPicker import error:', error);
    throw new Error('文档选择器不可用，请确保已安装 expo-document-picker');
  }
};

/**
 * 安全地动态导入图片选择器
 */
export const safeImagePicker = async () => {
  try {
    return await import('expo-image-picker');
  } catch (error) {
    console.error('ImagePicker import error:', error);
    throw new Error('图片选择器不可用，请确保已安装 expo-image-picker');
  }
};
