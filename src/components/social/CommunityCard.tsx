import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../common';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS } from '../../constants';

interface CommunityCardProps {
  title: string;
  description: string;
  icon: string;
  memberCount: number;
  postCount: number;
  onPress: () => void;
  disabled?: boolean;
}

export const CommunityCard: React.FC<CommunityCardProps> = ({
  title,
  description,
  icon,
  memberCount,
  postCount,
  onPress,
  disabled = false,
}) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
      style={[styles.container, disabled && styles.disabled]}
    >
      <Card style={styles.card}>
        <View style={styles.header}>
          <View style={[styles.iconContainer, disabled && styles.iconDisabled]}>
            <Ionicons name={icon as any} size={24} color={disabled ? COLORS.text.disabled : COLORS.primary} />
          </View>
          <View style={styles.titleContainer}>
            <Text style={[styles.title, disabled && styles.titleDisabled]}>{title}</Text>
            <Text style={[styles.description, disabled && styles.descriptionDisabled]}>
              {description}
            </Text>
          </View>
        </View>
        
        <View style={styles.stats}>
          <View style={styles.statItem}>
            <Ionicons name="people-outline" size={16} color={COLORS.text.secondary} />
            <Text style={styles.statText}>{memberCount} 成员</Text>
          </View>
          <View style={styles.statItem}>
            <Ionicons name="document-text-outline" size={16} color={COLORS.text.secondary} />
            <Text style={styles.statText}>{postCount} 帖子</Text>
          </View>
        </View>
        
        {disabled && (
          <View style={styles.lockOverlay}>
            <Ionicons name="lock-closed" size={16} color={COLORS.text.disabled} />
            <Text style={styles.lockText}>无访问权限</Text>
          </View>
        )}
      </Card>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.md,
  },
  disabled: {
    opacity: 0.6,
  },
  card: {
    position: 'relative',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.primary + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  iconDisabled: {
    backgroundColor: COLORS.background.secondary,
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text.primary,
    marginBottom: SPACING.xs,
  },
  titleDisabled: {
    color: COLORS.text.disabled,
  },
  description: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    lineHeight: 18,
  },
  descriptionDisabled: {
    color: COLORS.text.disabled,
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  statText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    marginLeft: SPACING.xs,
  },
  lockOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background.secondary,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
  },
  lockText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.text.disabled,
    marginLeft: SPACING.xs,
  },
});
