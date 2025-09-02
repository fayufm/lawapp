import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS } from '../../constants';
import { CommunityFilter } from '../../types';

interface CommunityFilterProps {
  visible: boolean;
  onClose: () => void;
  onApply: (filter: CommunityFilter) => void;
  currentFilter: CommunityFilter;
}

export const CommunityFilterModal: React.FC<CommunityFilterProps> = ({
  visible,
  onClose,
  onApply,
  currentFilter,
}) => {
  const [filter, setFilter] = useState<CommunityFilter>(currentFilter);

  const sortOptions = [
    { value: 'latest', label: '最新发布' },
    { value: 'popular', label: '最受欢迎' },
    { value: 'mostLiked', label: '点赞最多' },
    { value: 'mostCommented', label: '评论最多' },
  ] as const;

  const timeOptions = [
    { value: 'today', label: '今天' },
    { value: 'week', label: '本周' },
    { value: 'month', label: '本月' },
    { value: 'all', label: '全部时间' },
  ] as const;

  const authorOptions = [
    { value: 'all', label: '全部用户' },
    { value: 'lawyer', label: '仅律师' },
    { value: 'client', label: '仅用户' },
  ] as const;

  const handleApply = () => {
    onApply(filter);
    onClose();
  };

  const handleReset = () => {
    const defaultFilter: CommunityFilter = {
      sortBy: 'latest',
      timeRange: 'all',
      authorType: 'all',
      tags: [],
    };
    setFilter(defaultFilter);
  };

  const renderOptionGroup = (
    title: string,
    options: readonly any[],
    currentValue: any,
    onSelect: (value: any) => void
  ) => (
    <View style={styles.optionGroup}>
      <Text style={styles.optionGroupTitle}>{title}</Text>
      {options.map((option) => (
        <TouchableOpacity
          key={option.value}
          style={[
            styles.optionItem,
            currentValue === option.value && styles.optionItemSelected,
          ]}
          onPress={() => onSelect(option.value)}
        >
          <Text
            style={[
              styles.optionText,
              currentValue === option.value && styles.optionTextSelected,
            ]}
          >
            {option.label}
          </Text>
          {currentValue === option.value && (
            <Ionicons name="checkmark" size={20} color={COLORS.primary} />
          )}
        </TouchableOpacity>
      ))}
    </View>
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color={COLORS.text.primary} />
          </TouchableOpacity>
          <Text style={styles.title}>筛选帖子</Text>
          <TouchableOpacity onPress={handleReset} style={styles.resetButton}>
            <Text style={styles.resetText}>重置</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content}>
          {renderOptionGroup(
            '排序方式',
            sortOptions,
            filter.sortBy,
            (value) => setFilter({ ...filter, sortBy: value })
          )}

          {renderOptionGroup(
            '时间范围',
            timeOptions,
            filter.timeRange,
            (value) => setFilter({ ...filter, timeRange: value })
          )}

          {renderOptionGroup(
            '作者类型',
            authorOptions,
            filter.authorType,
            (value) => setFilter({ ...filter, authorType: value })
          )}

          <View style={styles.optionGroup}>
            <Text style={styles.optionGroupTitle}>热门标签</Text>
            <View style={styles.tagsContainer}>
              {['劳动法', '合同纠纷', '房产法', '知识产权', '婚姻家庭', '刑事辩护'].map((tag) => (
                <TouchableOpacity
                  key={tag}
                  style={[
                    styles.tagItem,
                    filter.tags?.includes(tag) && styles.tagItemSelected,
                  ]}
                  onPress={() => {
                    const currentTags = filter.tags || [];
                    const newTags = currentTags.includes(tag)
                      ? currentTags.filter(t => t !== tag)
                      : [...currentTags, tag];
                    setFilter({ ...filter, tags: newTags });
                  }}
                >
                  <Text
                    style={[
                      styles.tagText,
                      filter.tags?.includes(tag) && styles.tagTextSelected,
                    ]}
                  >
                    {tag}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity style={styles.applyButton} onPress={handleApply}>
            <Text style={styles.applyButtonText}>应用筛选</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background.primary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border.light,
  },
  closeButton: {
    padding: SPACING.xs,
  },
  title: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text.primary,
  },
  resetButton: {
    padding: SPACING.xs,
  },
  resetText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.primary,
    fontWeight: '500',
  },
  content: {
    flex: 1,
    padding: SPACING.lg,
  },
  optionGroup: {
    marginBottom: SPACING.xl,
  },
  optionGroupTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text.primary,
    marginBottom: SPACING.md,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.xs,
  },
  optionItemSelected: {
    backgroundColor: COLORS.primary + '20',
  },
  optionText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text.primary,
  },
  optionTextSelected: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  tagItem: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: COLORS.background.secondary,
    borderWidth: 1,
    borderColor: COLORS.border.light,
  },
  tagItemSelected: {
    backgroundColor: COLORS.primary + '20',
    borderColor: COLORS.primary,
  },
  tagText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
  },
  tagTextSelected: {
    color: COLORS.primary,
    fontWeight: '500',
  },
  footer: {
    padding: SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: COLORS.border.light,
  },
  applyButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
  },
  applyButtonText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.background.primary,
  },
});
