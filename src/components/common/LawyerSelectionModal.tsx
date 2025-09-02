import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button } from './Button';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS } from '../../constants';

export interface LawyerInfo {
  id: string;
  name: string;
  avatar?: string;
  specialties: string[];
  rating: number;
  experience: number;
  location: string;
  verified: boolean;
}

interface LawyerSelectionModalProps {
  visible: boolean;
  onClose: () => void;
  onSelectLawyer: (lawyer: LawyerInfo) => void;
  favoriteLawyers: LawyerInfo[];
  chatLawyers: LawyerInfo[];
  loading?: boolean;
}

export default function LawyerSelectionModal({
  visible,
  onClose,
  onSelectLawyer,
  favoriteLawyers,
  chatLawyers,
  loading = false,
}: LawyerSelectionModalProps) {
  const [selectedLawyer, setSelectedLawyer] = useState<LawyerInfo | null>(null);

  const handleSelectLawyer = (lawyer: LawyerInfo) => {
    setSelectedLawyer(lawyer);
  };

  const handleConfirm = () => {
    if (selectedLawyer) {
      onSelectLawyer(selectedLawyer);
      setSelectedLawyer(null);
      onClose();
    }
  };

  const handleCancel = () => {
    setSelectedLawyer(null);
    onClose();
  };

  const renderLawyerItem = (lawyer: LawyerInfo, isSelected: boolean) => (
    <TouchableOpacity
      key={lawyer.id}
      style={[
        styles.lawyerItem,
        isSelected && styles.lawyerItemSelected,
      ]}
      onPress={() => handleSelectLawyer(lawyer)}
      activeOpacity={0.7}
    >
      <View style={styles.lawyerInfo}>
        <View style={styles.avatarContainer}>
          {lawyer.avatar ? (
            <Image source={{ uri: lawyer.avatar }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Ionicons name="person" size={24} color={COLORS.text.secondary} />
            </View>
          )}
          {lawyer.verified && (
            <View style={styles.verifiedBadge}>
              <Ionicons name="checkmark" size={12} color={COLORS.white} />
            </View>
          )}
        </View>
        
        <View style={styles.lawyerDetails}>
          <View style={styles.lawyerHeader}>
            <Text style={styles.lawyerName}>{lawyer.name}</Text>
            <View style={styles.ratingContainer}>
              <Ionicons name="star" size={14} color="#FFD700" />
              <Text style={styles.rating}>{lawyer.rating.toFixed(1)}</Text>
            </View>
          </View>
          
          <Text style={styles.experience}>
            {lawyer.experience}年执业经验 • {lawyer.location}
          </Text>
          
          <View style={styles.specialties}>
            {lawyer.specialties.slice(0, 2).map((specialty, index) => (
              <View key={index} style={styles.specialtyTag}>
                <Text style={styles.specialtyText}>{specialty}</Text>
              </View>
            ))}
            {lawyer.specialties.length > 2 && (
              <Text style={styles.moreSpecialties}>
                +{lawyer.specialties.length - 2}
              </Text>
            )}
          </View>
        </View>
      </View>
      
      <View style={styles.selectionIndicator}>
        {isSelected ? (
          <Ionicons name="radio-button-on" size={24} color={COLORS.primary} />
        ) : (
          <Ionicons name="radio-button-off" size={24} color={COLORS.text.secondary} />
        )}
      </View>
    </TouchableOpacity>
  );

  const renderSection = (title: string, lawyers: LawyerInfo[], emptyText: string) => {
    if (lawyers.length === 0) {
      return (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{title}</Text>
          <View style={styles.emptySection}>
            <Text style={styles.emptyText}>{emptyText}</Text>
          </View>
        </View>
      );
    }

    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {lawyers.map(lawyer => renderLawyerItem(lawyer, selectedLawyer?.id === lawyer.id))}
      </View>
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleCancel}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
            <Text style={styles.cancelText}>取消</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>选择律师</Text>
          <TouchableOpacity
            style={[styles.confirmButton, !selectedLawyer && styles.confirmButtonDisabled]}
            onPress={handleConfirm}
            disabled={!selectedLawyer}
          >
            <Text style={[
              styles.confirmText,
              !selectedLawyer && styles.confirmTextDisabled
            ]}>
              确定
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {renderSection(
            '收藏的律师',
            favoriteLawyers,
            '您还没有收藏任何律师'
          )}
          
          {renderSection(
            '聊过天的律师',
            chatLawyers,
            '您还没有与任何律师聊过天'
          )}

          {favoriteLawyers.length === 0 && chatLawyers.length === 0 && (
            <View style={styles.noLawyersContainer}>
              <Ionicons name="people-outline" size={64} color={COLORS.text.disabled} />
              <Text style={styles.noLawyersTitle}>暂无可选择的律师</Text>
              <Text style={styles.noLawyersDescription}>
                您可以先浏览律师列表，收藏感兴趣的律师或与律师开始聊天
              </Text>
            </View>
          )}
        </ScrollView>
      </View>
    </Modal>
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
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border.light,
  },
  cancelButton: {
    padding: SPACING.sm,
  },
  cancelText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text.secondary,
  },
  headerTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text.primary,
  },
  confirmButton: {
    padding: SPACING.sm,
  },
  confirmButtonDisabled: {
    opacity: 0.5,
  },
  confirmText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.primary,
    fontWeight: '600',
  },
  confirmTextDisabled: {
    color: COLORS.text.disabled,
  },
  content: {
    flex: 1,
  },
  section: {
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text.primary,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.background.secondary,
  },
  lawyerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border.light,
  },
  lawyerItemSelected: {
    backgroundColor: COLORS.primary + '10',
    borderLeftWidth: 3,
    borderLeftColor: COLORS.primary,
  },
  lawyerInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    position: 'relative',
    marginRight: SPACING.md,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  avatarPlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.background.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: COLORS.success,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  lawyerDetails: {
    flex: 1,
  },
  lawyerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.xs,
  },
  lawyerName: {
    fontSize: FONT_SIZES.md,
    fontWeight: 'bold',
    color: COLORS.text.primary,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rating: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    marginLeft: SPACING.xs,
  },
  experience: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    marginBottom: SPACING.sm,
  },
  specialties: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  specialtyTag: {
    backgroundColor: COLORS.primary + '15',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
    marginRight: SPACING.xs,
    marginBottom: SPACING.xs,
  },
  specialtyText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.primary,
    fontWeight: '500',
  },
  moreSpecialties: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.text.secondary,
    marginLeft: SPACING.xs,
  },
  selectionIndicator: {
    marginLeft: SPACING.md,
  },
  emptySection: {
    padding: SPACING.lg,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text.secondary,
    textAlign: 'center',
  },
  noLawyersContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
    marginTop: SPACING.xxl,
  },
  noLawyersTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text.primary,
    marginTop: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  noLawyersDescription: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text.secondary,
    textAlign: 'center',
    lineHeight: 22,
  },
});
