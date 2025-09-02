import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS } from '../../constants';

interface ImagePickerModalProps {
  visible: boolean;
  onClose: () => void;
  onTakePhoto: () => void;
  onPickFromLibrary: () => void;
}

const { width } = Dimensions.get('window');

export default function ImagePickerModal({
  visible,
  onClose,
  onTakePhoto,
  onPickFromLibrary,
}: ImagePickerModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>选择图片</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color={COLORS.text.secondary} />
            </TouchableOpacity>
          </View>
          
          <View style={styles.options}>
            <TouchableOpacity style={styles.option} onPress={onTakePhoto}>
              <View style={styles.iconContainer}>
                <Ionicons name="camera" size={32} color={COLORS.primary} />
              </View>
              <Text style={styles.optionText}>拍照</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.option} onPress={onPickFromLibrary}>
              <View style={styles.iconContainer}>
                <Ionicons name="images" size={32} color={COLORS.primary} />
              </View>
              <Text style={styles.optionText}>从相册选择</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    backgroundColor: COLORS.background.card,
    borderRadius: BORDER_RADIUS.lg,
    width: width * 0.8,
    maxWidth: 320,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border.light,
  },
  title: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text.primary,
  },
  closeButton: {
    padding: SPACING.xs,
  },
  options: {
    flexDirection: 'row',
    padding: SPACING.lg,
  },
  option: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: SPACING.lg,
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  optionText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text.primary,
    fontWeight: '500',
  },
});
