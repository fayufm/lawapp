import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  TouchableOpacity,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NavigationProps } from '../types';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ImagePickerModal from '../components/common/ImagePickerModal';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS } from '../constants';
import { useAuth } from '../contexts/AuthContext';
import { DataPersistence } from '../utils/storageUtils';
import { PermissionManager } from '../utils/permissionManager';

export default function PersonalInfoScreen({ navigation }: NavigationProps<'PersonalInfo'>) {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: '',
    bio: '',
    avatar: '',
    profileBackground: '',
  });
  const [isImagePickerVisible, setIsImagePickerVisible] = useState(false);
  const [isBackgroundPickerVisible, setIsBackgroundPickerVisible] = useState(false);

  useEffect(() => {
    loadUserProfile();
  }, []);

  const loadUserProfile = async () => {
    try {
      setLoading(true);
      const dataPersistence = DataPersistence.getInstance();
      const userData = await dataPersistence.getUserData();
      
      if (userData) {
        setFormData({
          name: userData.name || '',
          email: userData.email || '',
          phone: userData.phone || '',
          address: userData.address || '',
          bio: userData.bio || '',
          avatar: userData.avatar || '',
          profileBackground: userData.profileBackground || '',
        });
      }
    } catch (error) {
      console.error('Load profile error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      
      // 验证必填字段
      if (!formData.name.trim()) {
        Alert.alert('错误', '请输入姓名');
        return;
      }
      
      if (!formData.email.trim()) {
        Alert.alert('错误', '请输入邮箱');
        return;
      }

      // 更新用户信息
      const updatedUser = {
        ...user,
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
      };

      await updateUser(updatedUser);
      
      // 保存扩展信息
      const dataPersistence = DataPersistence.getInstance();
      await dataPersistence.storeUserData({
        ...updatedUser,
        address: formData.address.trim(),
        bio: formData.bio.trim(),
        avatar: formData.avatar,
        profileBackground: formData.profileBackground,
      });

      Alert.alert('成功', '个人信息已更新', [
        { text: '确定', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      Alert.alert('错误', '保存失败，请重试');
      console.error('Save profile error:', error);
    } finally {
      setSaving(false);
    }
  };

  const updateFormData = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleAvatarUpdate = (uri: string) => {
    setFormData(prev => ({ ...prev, avatar: uri }));
    setIsImagePickerVisible(false);
  };

  const handleBackgroundUpdate = (uri: string) => {
    setFormData(prev => ({ ...prev, profileBackground: uri }));
    setIsBackgroundPickerVisible(false);
  };

  const handleTakePhoto = async () => {
    console.log('Taking photo from PersonalInfoScreen...');
    setIsImagePickerVisible(false);
    try {
      const uri = await PermissionManager.takePhoto();
      console.log('Photo taken, URI:', uri);
      if (uri) {
        handleAvatarUpdate(uri);
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('错误', '拍照失败，请重试');
    }
  };

  const handlePickFromLibrary = async () => {
    console.log('Picking from library from PersonalInfoScreen...');
    setIsImagePickerVisible(false);
    try {
      const uri = await PermissionManager.pickImage();
      console.log('Image picked, URI:', uri);
      if (uri) {
        handleAvatarUpdate(uri);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('错误', '选择图片失败，请重试');
    }
  };

  const handleTakeBackgroundPhoto = async () => {
    console.log('Taking background photo from PersonalInfoScreen...');
    setIsBackgroundPickerVisible(false);
    try {
      const uri = await PermissionManager.takePhoto();
      console.log('Background photo taken, URI:', uri);
      if (uri) {
        handleBackgroundUpdate(uri);
      }
    } catch (error) {
      console.error('Error taking background photo:', error);
      Alert.alert('错误', '拍照失败，请重试');
    }
  };

  const handlePickBackgroundFromLibrary = async () => {
    console.log('Picking background from library from PersonalInfoScreen...');
    setIsBackgroundPickerVisible(false);
    try {
      const uri = await PermissionManager.pickImage();
      console.log('Background image picked, URI:', uri);
      if (uri) {
        handleBackgroundUpdate(uri);
      }
    } catch (error) {
      console.error('Error picking background image:', error);
      Alert.alert('错误', '选择背景图片失败，请重试');
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <LoadingSpinner text="加载中..." />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>个人信息</Text>
      </View>

      <View style={styles.formSection}>
        <View style={styles.avatarSection}>
          <TouchableOpacity
            style={styles.avatarWrapper}
            onPress={() => setIsImagePickerVisible(true)}
          >
            {formData.avatar ? (
              <Image source={{ uri: formData.avatar }} style={styles.avatar} />
            ) : (
              <View style={styles.avatar}>
                <Ionicons name="person" size={40} color={COLORS.text.secondary} />
              </View>
            )}
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.changeAvatarButton}
            onPress={() => setIsImagePickerVisible(true)}
          >
            <Text style={styles.changeAvatarText}>更换头像</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.changeBackgroundButton}
            onPress={() => setIsBackgroundPickerVisible(true)}
          >
            <Text style={styles.changeBackgroundText}>更改背景</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>基本信息</Text>
          
          <Input
            label="姓名 *"
            placeholder="请输入您的姓名"
            value={formData.name}
            onChangeText={(value) => updateFormData('name', value)}
            leftIcon="person-outline"
          />

          <Input
            label="邮箱 *"
            placeholder="请输入邮箱地址"
            value={formData.email}
            onChangeText={(value) => updateFormData('email', value)}
            leftIcon="mail-outline"
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Input
            label="手机号"
            placeholder="请输入手机号码"
            value={formData.phone}
            onChangeText={(value) => updateFormData('phone', value)}
            leftIcon="call-outline"
            keyboardType="phone-pad"
          />

          <Input
            label="地址"
            placeholder="请输入您的地址"
            value={formData.address}
            onChangeText={(value) => updateFormData('address', value)}
            leftIcon="location-outline"
            multiline
            numberOfLines={2}
          />

          <Input
            label="个人简介"
            placeholder="请简单介绍一下自己"
            value={formData.bio}
            onChangeText={(value) => updateFormData('bio', value)}
            leftIcon="document-text-outline"
            multiline
            numberOfLines={4}
            maxLength={200}
          />
        </View>
      </View>

      <View style={styles.buttonContainer}>
        <Button
          title="保存"
          onPress={handleSave}
          loading={saving}
          style={styles.saveButton}
        />
      </View>

      <ImagePickerModal
        visible={isImagePickerVisible}
        onClose={() => setIsImagePickerVisible(false)}
        onTakePhoto={handleTakePhoto}
        onPickFromLibrary={handlePickFromLibrary}
      />
      
      <ImagePickerModal
        visible={isBackgroundPickerVisible}
        onClose={() => setIsBackgroundPickerVisible(false)}
        onTakePhoto={handleTakeBackgroundPhoto}
        onPickFromLibrary={handlePickBackgroundFromLibrary}
      />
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
  avatarSection: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  avatarWrapper: {
    marginBottom: SPACING.md,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.background.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  changeAvatarButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  changeAvatarText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.primary,
    fontWeight: '500',
  },
  changeBackgroundButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    marginTop: SPACING.sm,
  },
  changeBackgroundText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.secondary,
    fontWeight: '500',
  },
  formSection: {
    padding: SPACING.lg,
    backgroundColor: COLORS.background.primary,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text.primary,
    marginBottom: SPACING.md,
  },
  buttonContainer: {
    padding: SPACING.lg,
  },
  saveButton: {
    marginTop: SPACING.md,
  },
});
