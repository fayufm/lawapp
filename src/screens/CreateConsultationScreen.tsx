import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS, LAWYER_SPECIALTIES, URGENCY_LEVELS } from '../constants';
import { useAuth } from '../contexts/AuthContext';
import { consultationService } from '../services/api';
import { ConsultationRequest, NavigationProps } from '../types';

export default function CreateConsultationScreen({ navigation }: NavigationProps<'CreateConsultation'>) {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    urgency: 'normal',
    budget: '',
    preferredLawyer: '',
  });
  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const [creating, setCreating] = useState(false);

  const validateForm = () => {
    const newErrors: {[key: string]: string} = {};

    if (!formData.title.trim()) {
      newErrors.title = '请输入咨询标题';
    }

    if (!formData.description.trim()) {
      newErrors.description = '请详细描述您的问题';
    } else if (formData.description.length < 20) {
      newErrors.description = '问题描述至少需要20个字符';
    }

    if (!formData.category) {
      newErrors.category = '请选择咨询类别';
    }

    if (!formData.budget || parseInt(formData.budget) < 100) {
      newErrors.budget = '请输入有效的预算（最低100元）';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCreate = async () => {
    if (!validateForm()) {
      return;
    }

    setCreating(true);
    try {
      const request: Omit<ConsultationRequest, 'id' | 'createdAt' | 'status' | 'lawyerId' | 'lawyerName'> = {
        clientId: user?.id || '',
        clientName: user?.name || '',
        title: formData.title,
        description: formData.description,
        category: formData.category,
        urgency: formData.urgency as 'low' | 'normal' | 'urgent',
        budget: {
          min: parseInt(formData.budget),
          max: parseInt(formData.budget) * 1.5
        },
        preferredLawyer: formData.preferredLawyer || undefined,
      };

      await consultationService.createRequest(request);
      Alert.alert('成功', '咨询请求已提交，请等待律师回复', [
        { text: '确定', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      Alert.alert('错误', '提交失败，请重试');
      console.error('Create consultation error:', error);
    } finally {
      setCreating(false);
    }
  };

  const updateField = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const renderCategorySelector = () => (
    <View style={styles.selectorContainer}>
      <Text style={styles.selectorLabel}>咨询类别 *</Text>
      {errors.category && (
        <Text style={styles.errorText}>{errors.category}</Text>
      )}
      <View style={styles.categoriesGrid}>
        {LAWYER_SPECIALTIES.map((category) => (
          <TouchableOpacity
            key={category}
            style={[
              styles.categoryItem,
              formData.category === category && styles.categoryItemActive
            ]}
            onPress={() => updateField('category', category)}
          >
            <Text style={[
              styles.categoryText,
              formData.category === category && styles.categoryTextActive
            ]}>
              {category}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderUrgencySelector = () => (
    <View style={styles.selectorContainer}>
      <Text style={styles.selectorLabel}>紧急程度</Text>
      <View style={styles.urgencyOptions}>
        {URGENCY_LEVELS.map((level) => (
          <TouchableOpacity
            key={level.value}
            style={[
              styles.urgencyItem,
              formData.urgency === level.value && styles.urgencyItemActive
            ]}
            onPress={() => updateField('urgency', level.value)}
          >
            <View style={[
              styles.urgencyIndicator,
              { backgroundColor: level.color }
            ]} />
            <Text style={[
              styles.urgencyText,
              formData.urgency === level.value && styles.urgencyTextActive
            ]}>
              {level.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>创建咨询</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>基本信息</Text>
        
        <Input
          label="咨询标题"
          placeholder="请简要描述您的问题"
          value={formData.title}
          onChangeText={(value) => updateField('title', value)}
          error={errors.title}
          maxLength={50}
        />

        <Input
          label="问题描述"
          placeholder="请详细描述您遇到的法律问题，包括相关背景、时间、涉及金额等信息..."
          value={formData.description}
          onChangeText={(value) => updateField('description', value)}
          error={errors.description}
          multiline
          style={styles.descriptionInput}
          maxLength={1000}
        />

        {renderCategorySelector()}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>咨询设置</Text>
        
        {renderUrgencySelector()}

        <Input
          label="预算范围（元）"
          placeholder="请输入您的预算"
          value={formData.budget}
          onChangeText={(value) => updateField('budget', value)}
          keyboardType="numeric"
          error={errors.budget}
        />

        <Input
          label="指定律师（可选）"
          placeholder="如果您有心仪的律师，请输入姓名"
          value={formData.preferredLawyer}
          onChangeText={(value) => updateField('preferredLawyer', value)}
        />
      </View>

      <View style={styles.section}>
        <View style={styles.tipsContainer}>
          <Ionicons name="information-circle" size={20} color={COLORS.info} />
          <View style={styles.tipsContent}>
            <Text style={styles.tipsTitle}>温馨提示</Text>
            <Text style={styles.tipsText}>
              • 请详细描述您的问题，有助于律师更好地理解和回复{'\n'}
              • 提交后律师会在24小时内回复{'\n'}
              • 您可以随时在"我的咨询"中查看进度
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.actionButtons}>
        <Button
          title="提交咨询"
          onPress={handleCreate}
          loading={creating}
          style={styles.submitButton}
        />
      </View>
    </ScrollView>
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
  },
  backButton: {
    marginRight: SPACING.md,
  },
  headerTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text.primary,
  },
  section: {
    backgroundColor: COLORS.background.card,
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.md,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border.light,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text.primary,
    marginBottom: SPACING.md,
  },
  descriptionInput: {
    minHeight: 120,
  },
  selectorContainer: {
    marginTop: SPACING.md,
  },
  selectorLabel: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text.primary,
    marginBottom: SPACING.sm,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: SPACING.sm,
  },
  categoryItem: {
    backgroundColor: COLORS.background.secondary,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    marginRight: SPACING.sm,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border.light,
  },
  categoryItemActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  categoryText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
  },
  categoryTextActive: {
    color: COLORS.background.primary,
  },
  urgencyOptions: {
    marginTop: SPACING.sm,
  },
  urgencyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.sm,
    backgroundColor: COLORS.background.secondary,
    borderWidth: 1,
    borderColor: COLORS.border.light,
  },
  urgencyItemActive: {
    backgroundColor: COLORS.primary + '20',
    borderColor: COLORS.primary,
  },
  urgencyIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: SPACING.sm,
  },
  urgencyText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
  },
  urgencyTextActive: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  tipsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: SPACING.md,
    backgroundColor: COLORS.info + '10',
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.info + '30',
  },
  tipsContent: {
    flex: 1,
    marginLeft: SPACING.sm,
  },
  tipsTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.info,
    marginBottom: SPACING.xs,
  },
  tipsText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    lineHeight: 20,
  },
  errorText: {
    color: COLORS.error,
    fontSize: FONT_SIZES.sm,
    marginBottom: SPACING.sm,
  },
  actionButtons: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xl,
  },
  submitButton: {
    marginTop: SPACING.md,
  },
});
