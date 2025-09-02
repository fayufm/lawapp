import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS } from '../../constants';
import { useTheme } from '../../contexts/ThemeContext';

export interface FileItem {
  id: string;
  name: string;
  size: number;
  type: string;
  uri: string;
}

interface Props {
  files: FileItem[];
  onFilesChange: (files: FileItem[]) => void;
  maxFiles?: number;
  allowedTypes?: string[];
  maxFileSize?: number; // in MB
}

export default function FileUpload({
  files,
  onFilesChange,
  maxFiles = 5,
  allowedTypes = ['image/*', 'application/pdf', 'application/msword'],
  maxFileSize = 10,
}: Props) {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  const handleSelectFiles = async () => {
    try {
      // TODO: 实现文件选择逻辑
      // 可以使用 expo-document-picker 或 react-native-image-picker
      Alert.alert('提示', '文件上传功能正在开发中');
      
      // 模拟文件选择
      const mockFile: FileItem = {
        id: `file_${Date.now()}`,
        name: `文档_${files.length + 1}.pdf`,
        size: Math.floor(Math.random() * 1000000) + 100000,
        type: 'application/pdf',
        uri: 'file://mock/path/document.pdf',
      };
      
      if (files.length < maxFiles) {
        onFilesChange([...files, mockFile]);
      } else {
        Alert.alert('提示', `最多只能上传${maxFiles}个文件`);
      }
    } catch (error) {
      Alert.alert('错误', '文件选择失败');
    }
  };

  const handleRemoveFile = (fileId: string) => {
    const updatedFiles = files.filter(file => file.id !== fileId);
    onFilesChange(updatedFiles);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (type: string) => {
    if (type.startsWith('image/')) return 'image';
    if (type === 'application/pdf') return 'document-text';
    if (type.includes('word')) return 'document';
    return 'document-outline';
  };

  const renderFileItem = ({ item }: { item: FileItem }) => (
    <View style={styles.fileItem}>
      <View style={styles.fileInfo}>
        <Ionicons 
          name={getFileIcon(item.type)} 
          size={24} 
          color={colors.primary} 
        />
        <View style={styles.fileDetails}>
          <Text style={styles.fileName} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={styles.fileSize}>
            {formatFileSize(item.size)}
          </Text>
        </View>
      </View>
      
      <TouchableOpacity
        style={styles.removeButton}
        onPress={() => handleRemoveFile(item.id)}
      >
        <Ionicons name="close-circle" size={20} color={colors.error} />
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.uploadButton}
        onPress={handleSelectFiles}
      >
        <Ionicons name="cloud-upload" size={24} color={colors.primary} />
        <Text style={styles.uploadText}>选择文件</Text>
        <Text style={styles.uploadHint}>
          最多{maxFiles}个文件，单个文件不超过{maxFileSize}MB
        </Text>
      </TouchableOpacity>

      {files.length > 0 && (
        <View style={styles.filesList}>
          <Text style={styles.filesTitle}>已选择的文件 ({files.length})</Text>
          <FlatList
            data={files}
            renderItem={renderFileItem}
            keyExtractor={item => item.id}
            showsVerticalScrollIndicator={false}
          />
        </View>
      )}
    </View>
  );
}

const createStyles = (colors: any) => StyleSheet.create({
  container: {
    marginVertical: SPACING.md,
  },
  uploadButton: {
    borderWidth: 2,
    borderColor: colors.primary,
    borderStyle: 'dashed',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.xl,
    alignItems: 'center',
    backgroundColor: colors.primary + '05',
  },
  uploadText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: colors.primary,
    marginTop: SPACING.sm,
  },
  uploadHint: {
    fontSize: FONT_SIZES.sm,
    color: colors.text.secondary,
    marginTop: SPACING.xs,
    textAlign: 'center',
  },
  filesList: {
    marginTop: SPACING.md,
  },
  filesTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: SPACING.sm,
  },
  fileItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.md,
    backgroundColor: colors.background.primary,
    borderRadius: BORDER_RADIUS.sm,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  fileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  fileDetails: {
    marginLeft: SPACING.md,
    flex: 1,
  },
  fileName: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '500',
    color: colors.text.primary,
  },
  fileSize: {
    fontSize: FONT_SIZES.xs,
    color: colors.text.secondary,
    marginTop: SPACING.xs,
  },
  removeButton: {
    padding: SPACING.sm,
  },
});
