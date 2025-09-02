import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Alert,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS } from '../../constants';
import { PermissionManager } from '../../utils/permissionManager';

interface MessageToolbarProps {
  visible: boolean;
  onClose: () => void;
  onSendLink: (url: string) => void;
  onSendPhoto: (uri: string, caption?: string) => void;
  onSendFile: (uri: string, fileName: string) => void;
  onSendTransfer: (amount: number, note: string) => void;
  onSendGif: (gifUrl: string) => void;
}

const MessageToolbar: React.FC<MessageToolbarProps> = ({
  visible,
  onClose,
  onSendLink,
  onSendPhoto,
  onSendFile,
  onSendTransfer,
  onSendGif,
}) => {
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [transferAmount, setTransferAmount] = useState('');
  const [transferNote, setTransferNote] = useState('');
  const [photoCaption, setPhotoCaption] = useState('');
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);

  const handleTakePhoto = async () => {
    try {
      const uri = await PermissionManager.takePhoto();
      if (uri) {
        setSelectedPhoto(uri);
        setShowPhotoModal(true);
      }
    } catch (error) {
      Alert.alert('错误', '拍照失败，请重试');
    }
  };

  const handlePickPhoto = async () => {
    try {
      const uri = await PermissionManager.pickImage();
      if (uri) {
        setSelectedPhoto(uri);
        setShowPhotoModal(true);
      }
    } catch (error) {
      Alert.alert('错误', '选择图片失败，请重试');
    }
  };

  const handleSendLink = () => {
    if (linkUrl.trim()) {
      onSendLink(linkUrl.trim());
      setLinkUrl('');
      setShowLinkModal(false);
      onClose();
    }
  };

  const handleSendTransfer = () => {
    const amount = parseFloat(transferAmount);
    if (amount > 0) {
      onSendTransfer(amount, transferNote.trim());
      setTransferAmount('');
      setTransferNote('');
      setShowTransferModal(false);
      onClose();
    } else {
      Alert.alert('错误', '请输入有效的转账金额');
    }
  };

  const handleSendPhoto = () => {
    if (selectedPhoto) {
      onSendPhoto(selectedPhoto, photoCaption.trim());
      setSelectedPhoto(null);
      setPhotoCaption('');
      setShowPhotoModal(false);
      onClose();
    }
  };

  const handleSendGif = () => {
    // 模拟GIF选择，实际应用中可以集成GIF库
    const mockGifUrl = 'https://media.giphy.com/media/3o7abKhOpu0NwenH3O/giphy.gif';
    onSendGif(mockGifUrl);
    onClose();
  };

  const handleSendFile = async () => {
    // 模拟文件选择，实际应用中需要使用DocumentPicker
    Alert.alert('文件选择', '此功能需要集成文档选择器', [
      { text: '取消' },
      { 
        text: '模拟发送', 
        onPress: () => {
          onSendFile('mock://document.pdf', '示例文档.pdf');
          onClose();
        }
      }
    ]);
  };

  const toolbarItems = [
    { icon: 'camera', label: '拍照', onPress: handleTakePhoto },
    { icon: 'image', label: '图片', onPress: handlePickPhoto },
    { icon: 'link', label: '链接', onPress: () => setShowLinkModal(true) },
    { icon: 'happy', label: 'GIF', onPress: handleSendGif },
    { icon: 'document', label: '文件', onPress: handleSendFile },
    { icon: 'card', label: '转账', onPress: () => setShowTransferModal(true) },
  ];

  return (
    <>
      <Modal
        visible={visible}
        transparent
        animationType="slide"
        onRequestClose={onClose}
      >
        <View style={styles.overlay}>
          <TouchableOpacity style={styles.overlayTouch} onPress={onClose} />
          <View style={styles.toolbar}>
            <View style={styles.toolbarHeader}>
              <Text style={styles.toolbarTitle}>发送内容</Text>
              <TouchableOpacity onPress={onClose}>
                <Ionicons name="close" size={24} color={COLORS.text.primary} />
              </TouchableOpacity>
            </View>
            <View style={styles.toolbarGrid}>
              {toolbarItems.map((item, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.toolbarItem}
                  onPress={item.onPress}
                >
                  <View style={styles.toolbarIcon}>
                    <Ionicons name={item.icon as any} size={24} color={COLORS.primary} />
                  </View>
                  <Text style={styles.toolbarLabel}>{item.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </Modal>

      {/* 链接输入模态框 */}
      <Modal
        visible={showLinkModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowLinkModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>发送链接</Text>
            <TextInput
              style={styles.input}
              placeholder="请输入链接地址"
              value={linkUrl}
              onChangeText={setLinkUrl}
              autoCapitalize="none"
              keyboardType="url"
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowLinkModal(false)}
              >
                <Text style={styles.cancelButtonText}>取消</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButton]}
                onPress={handleSendLink}
              >
                <Text style={styles.confirmButtonText}>发送</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* 转账模态框 */}
      <Modal
        visible={showTransferModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowTransferModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>转账</Text>
            <TextInput
              style={styles.input}
              placeholder="转账金额"
              value={transferAmount}
              onChangeText={setTransferAmount}
              keyboardType="numeric"
            />
            <TextInput
              style={styles.input}
              placeholder="转账备注（可选）"
              value={transferNote}
              onChangeText={setTransferNote}
              maxLength={50}
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowTransferModal(false)}
              >
                <Text style={styles.cancelButtonText}>取消</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButton]}
                onPress={handleSendTransfer}
              >
                <Text style={styles.confirmButtonText}>转账</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* 图片发送模态框 */}
      <Modal
        visible={showPhotoModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowPhotoModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>发送图片</Text>
            <TextInput
              style={styles.input}
              placeholder="添加图片说明（可选）"
              value={photoCaption}
              onChangeText={setPhotoCaption}
              maxLength={100}
              multiline
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowPhotoModal(false)}
              >
                <Text style={styles.cancelButtonText}>取消</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButton]}
                onPress={handleSendPhoto}
              >
                <Text style={styles.confirmButtonText}>发送</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  overlayTouch: {
    flex: 1,
  },
  toolbar: {
    backgroundColor: COLORS.background.primary,
    borderTopLeftRadius: BORDER_RADIUS.xl,
    borderTopRightRadius: BORDER_RADIUS.xl,
    paddingBottom: SPACING.xl,
  },
  toolbarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border.light,
  },
  toolbarTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text.primary,
  },
  toolbarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: SPACING.lg,
  },
  toolbarItem: {
    width: '33.33%',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  toolbarIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.background.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  toolbarLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.primary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: COLORS.background.primary,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.xl,
    width: '80%',
    maxWidth: 300,
  },
  modalTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text.primary,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border.light,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    fontSize: FONT_SIZES.md,
    color: COLORS.text.primary,
    marginBottom: SPACING.md,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: SPACING.md,
  },
  modalButton: {
    flex: 1,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: COLORS.background.secondary,
    marginRight: SPACING.sm,
  },
  confirmButton: {
    backgroundColor: COLORS.primary,
    marginLeft: SPACING.sm,
  },
  cancelButtonText: {
    color: COLORS.text.primary,
    fontSize: FONT_SIZES.md,
  },
  confirmButtonText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.md,
    fontWeight: 'bold',
  },
});

export default MessageToolbar;
