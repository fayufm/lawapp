import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { NavigationProps } from '../types';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS } from '../constants';
import { useTheme } from '../contexts/ThemeContext';
import FileUpload, { FileItem } from '../components/common/FileUpload';
import { Commission } from '../types/commission';

const CATEGORIES = [
  { key: 'civil', label: '民事法律' },
  { key: 'criminal', label: '刑事法律' },
  { key: 'commercial', label: '商业法律' },
  { key: 'labor', label: '劳动法律' },
  { key: 'family', label: '婚姻家庭' },
  { key: 'administrative', label: '行政法律' },
  { key: 'other', label: '其他' },
];

const URGENCY_LEVELS = [
  { key: 'low', label: '不紧急', color: '#4CAF50' },
  { key: 'medium', label: '一般', color: '#FF9800' },
  { key: 'high', label: '紧急', color: '#F44336' },
  { key: 'urgent', label: '非常紧急', color: '#D32F2F' },
];

export default function CreateCommissionScreen({ navigation }: NavigationProps<'CreateCommission'>) {
  const { user } = useAuth();
  const { colors } = useTheme();
  const styles = createStyles(colors);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    budgetMin: '',
    budgetMax: '',
    deadline: new Date(),
    urgency: 'medium' as 'low' | 'medium' | 'high',
    location: '',
    city: '',
    district: '',
  });
  const [attachments, setAttachments] = useState<FileItem[]>([]);

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setFormData(prev => ({
        ...prev,
        deadline: selectedDate
      }));
    }
  };

  const validateForm = () => {
    if (!formData.title.trim()) {
      Alert.alert('错误', '请输入委托标题');
      return false;
    }
    if (!formData.description.trim()) {
      Alert.alert('错误', '请输入委托描述');
      return false;
    }
    if (!formData.budgetMin || !formData.budgetMax) {
      Alert.alert('错误', '请输入预算范围');
      return false;
    }
    const minBudget = parseInt(formData.budgetMin);
    const maxBudget = parseInt(formData.budgetMax);
    if (minBudget <= 0 || maxBudget <= 0) {
      Alert.alert('错误', '预算金额必须大于0');
      return false;
    }
    if (minBudget >= maxBudget) {
      Alert.alert('错误', '最高预算必须大于最低预算');
      return false;
    }
    if (formData.deadline <= new Date()) {
      Alert.alert('错误', '截止日期必须晚于当前时间');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      // TODO: 实现API调用
      // const commissionData = {
      //   ...formData,
      //   clientId: user?.id,
      //   budget: {
      //     min: parseInt(formData.budgetMin),
      //     max: parseInt(formData.budgetMax)
      //   },
      //   location: formData.city ? {
      //     city: formData.city,
      //     district: formData.district
      //   } : undefined
      // };
      // await commissionService.createCommission(commissionData);

      Alert.alert(
        '发布成功',
        '您的委托已成功发布，律师们将很快看到并投标',
        [
          {
            text: '确定',
            onPress: () => navigation.goBack()
          }
        ]
      );
    } catch (error) {
      Alert.alert('错误', '发布委托失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const renderCategorySelector = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>法律类别 *</Text>
      <View style={styles.categoryGrid}>
        {CATEGORIES.map(category => (
          <TouchableOpacity
            key={category.key}
            style={[
              styles.categoryItem,
              formData.category === category.key && styles.categoryItemSelected
            ]}
            onPress={() => handleInputChange('category', category.key)}
          >
            <Text style={[
              styles.categoryText,
              formData.category === category.key && styles.categoryTextSelected
            ]}>
              {category.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderUrgencySelector = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>紧急程度</Text>
      <View style={styles.urgencyGrid}>
        {URGENCY_LEVELS.map(level => (
          <TouchableOpacity
            key={level.key}
            style={[
              styles.urgencyItem,
              formData.urgency === level.key && { borderColor: level.color, backgroundColor: level.color + '20' }
            ]}
            onPress={() => handleInputChange('urgency', level.key)}
          >
            <View style={[styles.urgencyDot, { backgroundColor: level.color }]} />
            <Text style={[
              styles.urgencyText,
              formData.urgency === level.key && { color: level.color }
            ]}>
              {level.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>发布委托</Text>
        <TouchableOpacity
          style={styles.submitButton}
          onPress={handleSubmit}
          disabled={loading}
        >
          <Text style={styles.submitButtonText}>
            {loading ? '发布中...' : '发布'}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>委托标题 *</Text>
          <TextInput
            style={styles.textInput}
            placeholder="请简要描述您的法律需求"
            value={formData.title}
            onChangeText={(text) => handleInputChange('title', text)}
            maxLength={50}
          />
          <Text style={styles.charCount}>{formData.title.length}/50</Text>
        </View>

        {renderCategorySelector()}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>详细描述 *</Text>
          <TextInput
            style={[styles.textInput, styles.textArea]}
            placeholder="请详细描述您遇到的法律问题，包括相关背景、具体需求等"
            value={formData.description}
            onChangeText={(text) => handleInputChange('description', text)}
            multiline
            numberOfLines={6}
            textAlignVertical="top"
            maxLength={1000}
          />
          <Text style={styles.charCount}>{formData.description.length}/1000</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>预算范围 *</Text>
          <View style={styles.budgetRow}>
            <View style={styles.budgetInput}>
              <Text style={styles.budgetLabel}>最低预算</Text>
              <TextInput
                style={styles.textInput}
                placeholder="0"
                value={formData.budgetMin}
                onChangeText={(text) => handleInputChange('budgetMin', text.replace(/[^0-9]/g, ''))}
                keyboardType="numeric"
              />
              <Text style={styles.currencySymbol}>元</Text>
            </View>
            <Text style={styles.budgetSeparator}>-</Text>
            <View style={styles.budgetInput}>
              <Text style={styles.budgetLabel}>最高预算</Text>
              <TextInput
                style={styles.textInput}
                placeholder="0"
                value={formData.budgetMax}
                onChangeText={(text) => handleInputChange('budgetMax', text.replace(/[^0-9]/g, ''))}
                keyboardType="numeric"
              />
              <Text style={styles.currencySymbol}>元</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>截止日期 *</Text>
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => setShowDatePicker(true)}
          >
            <Ionicons name="calendar-outline" size={20} color={colors.primary} />
            <Text style={styles.dateText}>
              {formData.deadline.toLocaleDateString('zh-CN')}
            </Text>
            <Ionicons name="chevron-down" size={20} color={colors.text.secondary} />
          </TouchableOpacity>
        </View>

        {renderUrgencySelector()}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>地区要求</Text>
          <View style={styles.locationRow}>
            <TextInput
              style={[styles.textInput, styles.locationInput]}
              placeholder="城市"
              value={formData.city}
              onChangeText={(text) => handleInputChange('city', text)}
            />
            <TextInput
              style={[styles.textInput, styles.locationInput]}
              placeholder="区县"
              value={formData.district}
              onChangeText={(text) => handleInputChange('district', text)}
            />
          </View>
          <Text style={styles.locationHint}>不填写表示不限制地区</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>温馨提示</Text>
          <View style={styles.tipsContainer}>
            <View style={styles.tipItem}>
              <Ionicons name="checkmark-circle" size={16} color={colors.success} />
              <Text style={styles.tipText}>详细描述有助于律师更好地理解您的需求</Text>
            </View>
            <View style={styles.tipItem}>
              <Ionicons name="checkmark-circle" size={16} color={colors.success} />
              <Text style={styles.tipText}>合理的预算范围能吸引更多优秀律师</Text>
            </View>
            <View style={styles.tipItem}>
              <Ionicons name="checkmark-circle" size={16} color={colors.success} />
              <Text style={styles.tipText}>平台将收取{(0.07).toFixed(2)}%的交易手续费</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>附件文档</Text>
          <FileUpload
            files={attachments}
            onFilesChange={setAttachments}
            maxFiles={5}
            allowedTypes={['image/*', 'application/pdf', 'application/msword']}
            maxFileSize={10}
          />
        </View>

        <View style={styles.bottomSpace} />
      </ScrollView>

      {/* TODO: 需要安装 @react-native-community/datetimepicker 依赖 */}
      {/* {showDatePicker && (
        <DateTimePicker
          value={formData.deadline}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleDateChange}
          minimumDate={new Date(Date.now() + 24 * 60 * 60 * 1000)} // 明天
        />
      )} */}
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
  },
  backButton: {
    padding: SPACING.sm,
    marginLeft: -SPACING.sm,
  },
  headerTitle: {
    flex: 1,
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: colors.text.primary,
    textAlign: 'center',
  },
  submitButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  submitButtonText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: colors.primary,
  },
  content: {
    flex: 1,
  },
  section: {
    backgroundColor: colors.background.primary,
    margin: SPACING.md,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: SPACING.md,
  },
  textInput: {
    borderWidth: 1,
    borderColor: colors.border.light,
    borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.md,
    fontSize: FONT_SIZES.md,
    color: colors.text.primary,
    backgroundColor: colors.background.secondary,
  },
  textArea: {
    height: 120,
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: FONT_SIZES.xs,
    color: colors.text.secondary,
    textAlign: 'right',
    marginTop: SPACING.xs,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -SPACING.xs,
  },
  categoryItem: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 1,
    borderColor: colors.border.light,
    margin: SPACING.xs,
    backgroundColor: colors.background.secondary,
  },
  categoryItemSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary + '20',
  },
  categoryText: {
    fontSize: FONT_SIZES.sm,
    color: colors.text.secondary,
  },
  categoryTextSelected: {
    color: colors.primary,
    fontWeight: '600',
  },
  budgetRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  budgetInput: {
    flex: 1,
  },
  budgetLabel: {
    fontSize: FONT_SIZES.sm,
    color: colors.text.secondary,
    marginBottom: SPACING.xs,
  },
  budgetSeparator: {
    fontSize: FONT_SIZES.lg,
    color: colors.text.secondary,
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.md,
  },
  currencySymbol: {
    position: 'absolute',
    right: SPACING.md,
    bottom: SPACING.md,
    fontSize: FONT_SIZES.md,
    color: colors.text.secondary,
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border.light,
    borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.md,
    backgroundColor: colors.background.secondary,
  },
  dateText: {
    flex: 1,
    fontSize: FONT_SIZES.md,
    color: colors.text.primary,
    marginLeft: SPACING.sm,
  },
  urgencyGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -SPACING.xs,
  },
  urgencyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 1,
    borderColor: colors.border.light,
    margin: SPACING.xs,
    backgroundColor: colors.background.secondary,
  },
  urgencyDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: SPACING.xs,
  },
  urgencyText: {
    fontSize: FONT_SIZES.sm,
    color: colors.text.secondary,
  },
  locationRow: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  locationInput: {
    flex: 1,
  },
  locationHint: {
    fontSize: FONT_SIZES.xs,
    color: colors.text.secondary,
    marginTop: SPACING.xs,
  },
  tipsContainer: {
    backgroundColor: colors.background.secondary,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.sm,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  tipText: {
    fontSize: FONT_SIZES.sm,
    color: colors.text.secondary,
    marginLeft: SPACING.sm,
    flex: 1,
  },
  bottomSpace: {
    height: SPACING.xl,
  },
});
