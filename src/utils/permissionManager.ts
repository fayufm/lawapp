import * as ImagePicker from 'expo-image-picker';
import * as MediaLibrary from 'expo-media-library';
import * as Contacts from 'expo-contacts';
import { Camera } from 'expo-camera';

interface Contact {
  id: string;
  name: string;
  phoneNumbers?: Array<{ number: string }>;
  emails?: Array<{ email: string }>;
}
import { Alert, Linking, Platform } from 'react-native';

export interface PermissionResult {
  granted: boolean;
  canAskAgain?: boolean;
  message?: string;
}

export class PermissionManager {
  /**
   * 请求相机权限
   */
  static async requestCameraPermission(): Promise<PermissionResult> {
    try {
      const { status, canAskAgain } = await Camera.requestCameraPermissionsAsync();
      
      if (status === 'granted') {
        return { granted: true };
      }
      
      if (!canAskAgain) {
        return {
          granted: false,
          canAskAgain: false,
          message: '相机权限被永久拒绝，请在设置中手动开启'
        };
      }
      
      return {
        granted: false,
        canAskAgain: true,
        message: '需要相机权限才能拍照'
      };
    } catch (error) {
      console.error('请求相机权限失败:', error);
      return {
        granted: false,
        message: '请求相机权限时发生错误'
      };
    }
  }

  /**
   * 请求相册权限
   */
  static async requestMediaLibraryPermission(): Promise<PermissionResult> {
    try {
      const { status, canAskAgain } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status === 'granted') {
        return { granted: true };
      }
      
      if (!canAskAgain) {
        return {
          granted: false,
          canAskAgain: false,
          message: '相册权限被永久拒绝，请在设置中手动开启'
        };
      }
      
      return {
        granted: false,
        canAskAgain: true,
        message: '需要相册权限才能选择照片'
      };
    } catch (error) {
      console.error('请求相册权限失败:', error);
      return {
        granted: false,
        message: '请求相册权限时发生错误'
      };
    }
  }

  /**
   * 请求通讯录权限
   */
  static async requestContactsPermission(): Promise<PermissionResult> {
    try {
      const { status } = await Contacts.requestPermissionsAsync();
      
      if (status === 'granted') {
        return { granted: true };
      }
      
      return {
        granted: false,
        message: '需要通讯录权限才能访问联系人'
      };
    } catch (error) {
      console.error('请求通讯录权限失败:', error);
      return {
        granted: false,
        message: '请求通讯录权限时发生错误'
      };
    }
  }

  /**
   * 检查相机权限状态
   */
  static async checkCameraPermission(): Promise<boolean> {
    try {
      const { status } = await Camera.getCameraPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('检查相机权限失败:', error);
      return false;
    }
  }

  /**
   * 检查相册权限状态
   */
  static async checkMediaLibraryPermission(): Promise<boolean> {
    try {
      const { status } = await ImagePicker.getMediaLibraryPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('检查相册权限失败:', error);
      return false;
    }
  }

  /**
   * 检查通讯录权限状态
   */
  static async checkContactsPermission(): Promise<boolean> {
    try {
      const { status } = await Contacts.getPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('检查通讯录权限失败:', error);
      return false;
    }
  }

  /**
   * 显示权限被拒绝的提示并引导用户到设置
   */
  static showPermissionDeniedAlert(permissionName: string, message?: string) {
    Alert.alert(
      '权限被拒绝',
      message || `需要${permissionName}权限才能使用此功能`,
      [
        { text: '取消', style: 'cancel' },
        {
          text: '去设置',
          onPress: () => {
            if (Platform.OS === 'ios') {
              Linking.openURL('app-settings:');
            } else {
              Linking.openSettings();
            }
          }
        }
      ]
    );
  }

  /**
   * 拍照
   */
  static async takePhoto(): Promise<string | null> {
    try {
      // 检查并请求相机权限
      const hasPermission = await this.checkCameraPermission();
      if (!hasPermission) {
        const permissionResult = await this.requestCameraPermission();
        if (!permissionResult.granted) {
          if (!permissionResult.canAskAgain) {
            this.showPermissionDeniedAlert('相机', permissionResult.message);
          }
          return null;
        }
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1] as [number, number],
        quality: 0.8,
      });

      console.log('Camera result:', result);

      if (!result.canceled && result.assets && result.assets.length > 0) {
        return result.assets[0].uri;
      }
      
      return null;
    } catch (error) {
      console.error('拍照失败:', error);
      Alert.alert('错误', '拍照失败，请重试');
      return null;
    }
  }

  /**
   * 从相册选择图片
   */
  static async pickImage(): Promise<string | null> {
    try {
      // 检查并请求相册权限
      const hasPermission = await this.checkMediaLibraryPermission();
      if (!hasPermission) {
        const permissionResult = await this.requestMediaLibraryPermission();
        if (!permissionResult.granted) {
          if (!permissionResult.canAskAgain) {
            this.showPermissionDeniedAlert('相册', permissionResult.message);
          }
          return null;
        }
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        allowsEditing: true,
        aspect: [1, 1] as [number, number],
        quality: 0.8,
      });

      console.log('Gallery result:', result);

      if (!result.canceled && result.assets && result.assets.length > 0) {
        return result.assets[0].uri;
      }
      
      return null;
    } catch (error) {
      console.error('选择图片失败:', error);
      Alert.alert('错误', '选择图片失败，请重试');
      return null;
    }
  }

  /**
   * 显示图片选择选项
   */
  static showImagePickerOptions(onImageSelected: (uri: string) => void) {
    Alert.alert(
      '选择图片',
      '请选择图片来源',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '拍照',
          onPress: async () => {
            const uri = await this.takePhoto();
            if (uri) {
              onImageSelected(uri);
            }
          }
        },
        {
          text: '从相册选择',
          onPress: async () => {
            const uri = await this.pickImage();
            if (uri) {
              onImageSelected(uri);
            }
          }
        }
      ]
    );
  }

  /**
   * 获取联系人列表
   */
  static async getContacts(): Promise<Contact[]> {
    try {
      const hasPermission = await this.checkContactsPermission();
      if (!hasPermission) {
        const permissionResult = await this.requestContactsPermission();
        if (!permissionResult.granted) {
          this.showPermissionDeniedAlert('通讯录', permissionResult.message);
          return [];
        }
      }

      const { data } = await Contacts.getContactsAsync({
        fields: [
          Contacts.Fields.Name,
          Contacts.Fields.PhoneNumbers,
          Contacts.Fields.Emails,
        ],
      });

      return data as Contact[];

    } catch (error) {
      console.error('获取联系人失败:', error);
      Alert.alert('错误', '获取联系人失败，请重试');
      return [];
    }
  }
}
