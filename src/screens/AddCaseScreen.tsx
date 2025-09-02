import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS } from '../constants';
import { NavigationProps } from '../types';
import { CaseInfo } from '../types/case';
import { useAuth } from '../contexts/AuthContext';
import * as DocumentPicker from 'expo-document-picker';

const CASE_CATEGORIES = [
  '民事纠纷',
  '刑事案件',
  '行政诉讼',
  '劳动争议',
  '合同纠纷',
  '婚姻家庭',
  '房产纠纷',
  '知识产权',
  '公司法务',
  '其他',
];

const PRIORITY_OPTIONS = [
  { value: 'low', label: '低', color: COLORS.success },
  { value: 'medium', label: '中', color: '#FFC107' },
  { value: 'high', label: '高', color: '#FF9800' },
  { value: 'urgent', label: '紧急', color: COLORS.error },
];

export default function AddCaseScreen({ navigation }: NavigationProps<'AddCase'>) {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    caseNumber: '',
    title: '',
    description: '',
    category: '',
    priority: 'medium' as CaseInfo['priority'],
    courtDate: '',
    notes: '',
  });
  const [selectedFiles, setSelectedFiles] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleFilePicker = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        multiple: true,
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets) {
        setSelectedFiles(prev => [...prev, ...result.assets]);
      }
    } catch (error) {
      console.error('文件选择错误:', error);
      Alert.alert('错误', '文件选择失败，请重试');
    }
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const validateForm = () => {
    if (!formData.title.trim()) {
      Alert.alert('提示', '请输入案件标题');
      return false;
    }
    if (!formData.description.trim()) {
      Alert.alert('提示', '请输入案件描述');
      return false;
    }
    if (!formData.category) {
      Alert.alert('提示', '请选择案件类型');
      return false;
    }
    return true;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    try {
      setLoading(true);
      
      // 生成案件号（如果用户没有输入）
      const caseNumber = formData.caseNumber || `CASE-${Date.now()}`;
      
      const newCase: Partial<CaseInfo> = {
        id: Date.now().toString(),
        caseNumber,
        title: formData.title,
        description: formData.description,
        category: formData.category,
        priority: formData.priority,
        status: 'draft',
        clientId: user?.id || '',
        clientName: user?.name || '',
        createdDate: new Date(),
        updatedDate: new Date(),
        courtDate: formData.courtDate ? new Date(formData.courtDate) : undefined,
        evidence: selectedFiles.map((file, index) => ({
          id: `${Date.now()}-${index}`,
          name: file.name,
          type: getFileType(file.mimeType),
          uri: file.uri,
          size: file.size || 0,
          uploadDate: new Date(),
          description: '',
        })),
        progress: [
          {
            id: '1',
            date: new Date(),
            title: '案件创建',
            description: '案件信息录入完成',
            status: 'completed',
            createdBy: user?.id || '',
          },
        ],
        tags: [],
        notes: formData.notes,
        isSharedWithLawyer: false,
      };

      // 这里应该保存到本地存储或发送到服务器
      console.log('保存案件:', newCase);
      
      Alert.alert(
        '成功',
        '案件创建成功！',
        [
          {
            text: '确定',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      console.error('保存案件失败:', error);
      Alert.alert('错误', '保存案件失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const getFileType = (mimeType: string): 'document' | 'image' | 'video' | 'audio' | 'other' => {
    if (mimeType?.startsWith('image/')) return 'image';
    if (mimeType?.startsWith('video/')) return 'video';
    if (mimeType?.startsWith('audio/')) return 'audio';
    if (mimeType?.includes('pdf') || mimeType?.includes('document') || mimeType?.includes('text')) return 'document';
    return 'other';
  };

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'image': return 'image-outline';
      case 'video': return 'videocam-outline';
      case 'audio': return 'musical-notes-outline';
      case 'document': return 'document-text-outline';
      default: return 'document-outline';
    }
  };

  const renderCategorySelector = () => (
    <View style={styles.selectorContainer}>
      <Text style={styles.selectorLabel}>案件类型 *</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
        {CASE_CATEGORIES.map((category) => (
          <TouchableOpacity
            key={category}
            style={[
              styles.categoryChip,
              formData.category === category && styles.categoryChipSelected,
            ]}
            onPress={() => handleInputChange('category', category)}
          >
            <Text
              style={[
                styles.categoryChipText,
                formData.category === category && styles.categoryChipTextSelected,
              ]}
            >
              {category}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const renderPrioritySelector = () => (
    <View style={styles.selectorContainer}>
      <Text style={styles.selectorLabel}>优先级</Text>
      <View style={styles.priorityContainer}>
        {PRIORITY_OPTIONS.map((option) => (
          <TouchableOpacity
            key={option.value}
            style={[
              styles.priorityChip,
              formData.priority === option.value && { backgroundColor: option.color + '20' },
            ]}
            onPress={() => handleInputChange('priority', option.value)}
          >
            <View
              style={[
                styles.priorityDot,
                { backgroundColor: option.color },
                formData.priority === option.value && styles.priorityDotSelected,
              ]}
            />
            <Text
              style={[
                styles.priorityText,
                formData.priority === option.value && { color: option.color },
              ]}
            >
              {option.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderFileList = () => (
    <View style={styles.fileSection}>
      <View style={styles.fileSectionHeader}>
        <Text style={styles.selectorLabel}>证据文件</Text>
        <TouchableOpacity style={styles.addFileButton} onPress={handleFilePicker}>
          <Ionicons name="add" size={20} color={COLORS.primary} />
          <Text style={styles.addFileText}>添加文件</Text>
        </TouchableOpacity>
      </View>
      
      {selectedFiles.length > 0 && (
        <View style={styles.fileList}>
          {selectedFiles.map((file, index) => (
            <View key={index} style={styles.fileItem}>
              <View style={styles.fileInfo}>
                <Ionicons
                  name={getFileIcon(getFileType(file.mimeType)) as any}
                  size={24}
                  color={COLORS.primary}
                />
                <View style={styles.fileDetails}>
                  <Text style={styles.fileName} numberOfLines={1}>
                    {file.name}
                  </Text>
                  <Text style={styles.fileSize}>
                    {file.size ? `${(file.size / 1024).toFixed(1)} KB` : '未知大小'}
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                style={styles.removeFileButton}
                onPress={() => removeFile(index)}
              >
                <Ionicons name="close" size={20} color={COLORS.error} />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>添加案件</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.form}>
          <Input
            placeholder="案件号（可选，系统将自动生成）"
            value={formData.caseNumber}
            onChangeText={(value) => handleInputChange('caseNumber', value)}
            leftIcon="document-text-outline"
          />

          <Input
            placeholder="案件标题 *"
            value={formData.title}
            onChangeText={(value) => handleInputChange('title', value)}
            leftIcon="briefcase-outline"
          />

          <Input
            placeholder="案件描述 *"
            value={formData.description}
            onChangeText={(value) => handleInputChange('description', value)}
            leftIcon="clipboard-outline"
            multiline
            numberOfLines={4}
            style={styles.textArea}
          />

          {renderCategorySelector()}
          {renderPrioritySelector()}

          <Input
            placeholder="开庭日期（可选）"
            value={formData.courtDate}
            onChangeText={(value) => handleInputChange('courtDate', value)}
            leftIcon="calendar-outline"
          />

          <Input
            placeholder="备注（可选）"
            value={formData.notes}
            onChangeText={(value) => handleInputChange('notes', value)}
            leftIcon="create-outline"
            multiline
            numberOfLines={3}
            style={styles.textArea}
          />

          {renderFileList()}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button
          title={loading ? '保存中...' : '保存案件'}
          onPress={handleSave}
          disabled={loading}
          style={styles.saveButton}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background.primary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.md,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border.light,
  },
  backButton: {
    padding: SPACING.sm,
  },
  headerTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.text.primary,
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
  },
  form: {
    padding: SPACING.md,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  selectorContainer: {
    marginBottom: SPACING.lg,
  },
  selectorLabel: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text.primary,
    marginBottom: SPACING.sm,
  },
  categoryScroll: {
    flexDirection: 'row',
  },
  categoryChip: {
    backgroundColor: COLORS.background.secondary,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
    marginRight: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border.light,
  },
  categoryChipSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  categoryChipText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.primary,
  },
  categoryChipTextSelected: {
    color: COLORS.white,
    fontWeight: '600',
  },
  priorityContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  priorityChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    marginHorizontal: SPACING.xs,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.background.secondary,
  },
  priorityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: SPACING.sm,
  },
  priorityDotSelected: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  priorityText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.primary,
  },
  fileSection: {
    marginBottom: SPACING.lg,
  },
  fileSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  addFileButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.primary + '10',
    borderRadius: BORDER_RADIUS.md,
  },
  addFileText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.primary,
    marginLeft: SPACING.xs,
    fontWeight: '600',
  },
  fileList: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border.light,
  },
  fileItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border.light,
  },
  fileInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  fileDetails: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  fileName: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text.primary,
    fontWeight: '500',
  },
  fileSize: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    marginTop: SPACING.xs,
  },
  removeFileButton: {
    padding: SPACING.sm,
  },
  footer: {
    padding: SPACING.md,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border.light,
  },
  saveButton: {
    marginTop: 0,
  },
});
