import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
// Note: DocumentPicker and ImagePicker will be imported conditionally to handle missing dependencies gracefully
import { StatusBar } from 'expo-status-bar';
import { useAuth } from '../../contexts/AuthContext';
import { Button, Input } from '../../components/common';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS, LAWYER_SPECIALTIES } from '../../constants';
import { isValidEmail, isValidPhone } from '../../utils';

export default function RegisterScreen({ navigation }: any) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    // 律师专用字段
    licenseNumber: '',
    specialties: [] as string[],
    experience: '',
    education: '',
    firm: '',
    hourlyRate: '',
    bio: '',
    location: {
      city: '',
      district: '',
      address: ''
    },
    attachments: [] as any[]
  });
  const [userType, setUserType] = useState<'lawyer' | 'client'>('client');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();

  const [errors, setErrors] = useState<{[key: string]: string}>({});

  const validateForm = () => {
    const newErrors: {[key: string]: string} = {};

    if (!formData.name.trim()) {
      newErrors.name = '请输入姓名';
    }

    if (!formData.email.trim()) {
      newErrors.email = '请输入邮箱';
    } else if (!isValidEmail(formData.email)) {
      newErrors.email = '请输入有效的邮箱地址';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = '请输入手机号';
    } else if (!isValidPhone(formData.phone)) {
      newErrors.phone = '请输入有效的手机号';
    }

    if (!formData.password) {
      newErrors.password = '请输入密码';
    } else if (formData.password.length < 6) {
      newErrors.password = '密码至少6位';
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = '密码确认不匹配';
    }

    // 律师专用字段验证
    if (userType === 'lawyer') {
      if (!formData.licenseNumber.trim()) {
        newErrors.licenseNumber = '请输入执业证号';
      }
      
      if (!formData.specialties.length) {
        newErrors.specialties = '请选择至少一个专业领域';
      }
      
      if (!formData.experience.trim()) {
        newErrors.experience = '请输入执业年限';
      } else if (parseInt(formData.experience) < 0) {
        newErrors.experience = '执业年限不能为负数';
      }
      
      if (!formData.education.trim()) {
        newErrors.education = '请输入教育背景';
      }
      
      if (!formData.firm.trim()) {
        newErrors.firm = '请输入律师事务所';
      }
      
      if (!formData.hourlyRate.trim()) {
        newErrors.hourlyRate = '请输入咨询费用';
      } else if (parseInt(formData.hourlyRate) < 100) {
        newErrors.hourlyRate = '咨询费用不能低于100元/小时';
      }
      
      if (!formData.bio.trim()) {
        newErrors.bio = '请输入个人简介';
      }
      
      if (!formData.location.city.trim()) {
        newErrors.locationCity = '请输入所在城市';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      await register(formData, userType);
    } catch (error) {
      Alert.alert('注册失败', error instanceof Error ? error.message : '未知错误');
    } finally {
      setLoading(false);
    }
  };

  const updateFormData = (key: string, value: string | string[] | object) => {
    setFormData(prev => ({ ...prev, [key]: value }));
    // 清除对应字段的错误
    if (errors[key]) {
      setErrors(prev => ({ ...prev, [key]: '' }));
    }
  };

  const updateLocationField = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      location: {
        ...prev.location,
        [field]: value
      }
    }));
  };

  const toggleSpecialty = (specialty: string) => {
    const currentSpecialties = formData.specialties;
    const updatedSpecialties = currentSpecialties.includes(specialty)
      ? currentSpecialties.filter(s => s !== specialty)
      : [...currentSpecialties, specialty];
    
    updateFormData('specialties', updatedSpecialties);
  };

  const pickDocument = async () => {
    try {
      // Dynamic import to handle missing dependency gracefully
      const DocumentPicker = await import('expo-document-picker');
      
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/pdf',
        copyToCacheDirectory: true,
      });
      
      if (!result.canceled && result.assets && result.assets[0]) {
        const file = result.assets[0];
        
        // 验证文件大小（最大10MB）
        if (file.size && file.size > 10 * 1024 * 1024) {
          Alert.alert('错误', '文件大小不能超过10MB');
          return;
        }
        
        const attachment = {
          id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
          fileName: file.name,
          fileType: 'pdf' as const,
          fileUri: file.uri,
          uploadedAt: new Date(),
          description: ''
        };
        
        const updatedAttachments = [...formData.attachments, attachment];
        updateFormData('attachments', updatedAttachments);
      }
    } catch (error) {
      console.error('Document picker error:', error);
      Alert.alert('错误', '文件选择失败，请确保已安装 expo-document-picker');
    }
  };

  const pickImage = async () => {
    try {
      // Dynamic import to handle missing dependency gracefully
      const ImagePicker = await import('expo-image-picker');
      
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('提示', '需要相册权限才能选择图片');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        const image = result.assets[0];
        
        // 验证图片大小（最大5MB）
        if (image.fileSize && image.fileSize > 5 * 1024 * 1024) {
          Alert.alert('错误', '图片大小不能超过5MB');
          return;
        }
        
        const attachment = {
          id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
          fileName: image.fileName || `image_${Date.now()}.jpg`,
          fileType: 'image' as const,
          fileUri: image.uri,
          uploadedAt: new Date(),
          description: ''
        };
        
        const updatedAttachments = [...formData.attachments, attachment];
        updateFormData('attachments', updatedAttachments);
      }
    } catch (error) {
      console.error('Image picker error:', error);
      Alert.alert('错误', '图片选择失败，请确保已安装 expo-image-picker');
    }
  };

  const removeAttachment = (attachmentId: string) => {
    const updatedAttachments = formData.attachments.filter(att => att.id !== attachmentId);
    updateFormData('attachments', updatedAttachments);
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar style="dark" />
      <ScrollView showsVerticalScrollIndicator={false}>
        
        <View style={styles.header}>
          <Text style={styles.title}>创建账号</Text>
          <Text style={styles.subtitle}>加入我们的法咨平台</Text>
        </View>

        <View style={styles.userTypeContainer}>
          <Text style={styles.label}>我是：</Text>
          <View style={styles.userTypeButtons}>
            <TouchableOpacity
              style={[
                styles.userTypeButton,
                userType === 'client' && styles.userTypeButtonActive
              ]}
              onPress={() => setUserType('client')}
            >
              <Text style={[
                styles.userTypeButtonText,
                userType === 'client' && styles.userTypeButtonTextActive
              ]}>
                寻求法律帮助的用户
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                styles.userTypeButton,
                userType === 'lawyer' && styles.userTypeButtonActive
              ]}
              onPress={() => setUserType('lawyer')}
            >
              <Text style={[
                styles.userTypeButtonText,
                userType === 'lawyer' && styles.userTypeButtonTextActive
              ]}>
                执业律师
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.form}>
          <Input
            placeholder="姓名"
            value={formData.name}
            onChangeText={(value) => updateFormData('name', value)}
            leftIcon="person-outline"
            error={errors.name}
          />
          
          <Input
            placeholder="邮箱"
            value={formData.email}
            onChangeText={(value) => updateFormData('email', value)}
            keyboardType="email-address"
            autoCapitalize="none"
            leftIcon="mail-outline"
            error={errors.email}
          />
          
          <Input
            placeholder="手机号"
            value={formData.phone}
            onChangeText={(value) => updateFormData('phone', value)}
            keyboardType="phone-pad"
            leftIcon="call-outline"
            error={errors.phone}
          />
          
          <Input
            placeholder="密码"
            value={formData.password}
            onChangeText={(value) => updateFormData('password', value)}
            secureTextEntry
            leftIcon="lock-closed-outline"
            error={errors.password}
          />
          
          <Input
            placeholder="确认密码"
            value={formData.confirmPassword}
            onChangeText={(value) => updateFormData('confirmPassword', value)}
            secureTextEntry
            leftIcon="lock-closed-outline"
            error={errors.confirmPassword}
          />

          {/* 律师专用字段 */}
          {userType === 'lawyer' && (
            <>
              <View style={styles.lawyerSection}>
                <Text style={styles.sectionTitle}>执业信息</Text>
                
                <Input
                  placeholder="执业证号"
                  value={formData.licenseNumber}
                  onChangeText={(value) => updateFormData('licenseNumber', value)}
                  leftIcon="document-text-outline"
                  error={errors.licenseNumber}
                />
                
                <Input
                  placeholder="律师事务所"
                  value={formData.firm}
                  onChangeText={(value) => updateFormData('firm', value)}
                  leftIcon="business-outline"
                  error={errors.firm}
                />
                
                <Input
                  placeholder="执业年限"
                  value={formData.experience}
                  onChangeText={(value) => updateFormData('experience', value)}
                  keyboardType="numeric"
                  leftIcon="time-outline"
                  error={errors.experience}
                />
                
                <Input
                  placeholder="咨询费用（元/小时）"
                  value={formData.hourlyRate}
                  onChangeText={(value) => updateFormData('hourlyRate', value)}
                  keyboardType="numeric"
                  leftIcon="card-outline"
                  error={errors.hourlyRate}
                />
                
                <Input
                  placeholder="教育背景"
                  value={formData.education}
                  onChangeText={(value) => updateFormData('education', value)}
                  leftIcon="school-outline"
                  error={errors.education}
                  multiline
                />
              </View>

              <View style={styles.lawyerSection}>
                <Text style={styles.sectionTitle}>专业领域</Text>
                {errors.specialties && (
                  <Text style={styles.errorText}>{errors.specialties}</Text>
                )}
                <View style={styles.specialtiesContainer}>
                  {LAWYER_SPECIALTIES.map((specialty) => (
                    <TouchableOpacity
                      key={specialty}
                      style={[
                        styles.specialtyTag,
                        formData.specialties.includes(specialty) && styles.specialtyTagActive
                      ]}
                      onPress={() => toggleSpecialty(specialty)}
                    >
                      <Text style={[
                        styles.specialtyText,
                        formData.specialties.includes(specialty) && styles.specialtyTextActive
                      ]}>
                        {specialty}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.lawyerSection}>
                <Text style={styles.sectionTitle}>办公地址</Text>
                
                <Input
                  placeholder="所在城市"
                  value={formData.location.city}
                  onChangeText={(value) => updateLocationField('city', value)}
                  leftIcon="location-outline"
                  error={errors.locationCity}
                />
                
                <Input
                  placeholder="区域"
                  value={formData.location.district}
                  onChangeText={(value) => updateLocationField('district', value)}
                  leftIcon="map-outline"
                />
                
                <Input
                  placeholder="详细地址"
                  value={formData.location.address}
                  onChangeText={(value) => updateLocationField('address', value)}
                  leftIcon="home-outline"
                  multiline
                />
              </View>

              <View style={styles.lawyerSection}>
                <Text style={styles.sectionTitle}>个人简介</Text>
                
                <Input
                  placeholder="请介绍您的专业背景和执业经验..."
                  value={formData.bio}
                  onChangeText={(value) => updateFormData('bio', value)}
                  error={errors.bio}
                  multiline
                  style={styles.bioInput}
                />
              </View>

              <View style={styles.lawyerSection}>
                <Text style={styles.sectionTitle}>附件资料（可选）</Text>
                <Text style={styles.sectionSubtitle}>您可以上传PDF文件或图片来展示您的专业资质、案例等</Text>
                
                <View style={styles.attachmentButtons}>
                  <TouchableOpacity style={styles.attachmentButton} onPress={pickDocument}>
                    <Ionicons name="document-outline" size={24} color={COLORS.primary} />
                    <Text style={styles.attachmentButtonText}>上传PDF</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity style={styles.attachmentButton} onPress={pickImage}>
                    <Ionicons name="image-outline" size={24} color={COLORS.primary} />
                    <Text style={styles.attachmentButtonText}>上传图片</Text>
                  </TouchableOpacity>
                </View>
                
                {formData.attachments.length > 0 && (
                  <View style={styles.attachmentsList}>
                    <Text style={styles.attachmentsTitle}>已上传文件：</Text>
                    {formData.attachments.map((attachment) => (
                      <View key={attachment.id} style={styles.attachmentItem}>
                        <View style={styles.attachmentInfo}>
                          <Ionicons 
                            name={attachment.fileType === 'pdf' ? 'document-outline' : 'image-outline'} 
                            size={20} 
                            color={COLORS.primary} 
                          />
                          <Text style={styles.attachmentName} numberOfLines={1}>
                            {attachment.fileName}
                          </Text>
                        </View>
                        <TouchableOpacity 
                          onPress={() => removeAttachment(attachment.id)}
                          style={styles.removeButton}
                        >
                          <Ionicons name="close-circle" size={20} color={COLORS.error} />
                        </TouchableOpacity>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            </>
          )}

          <Button
            title={loading ? '注册中...' : '注册'}
            onPress={handleRegister}
            loading={loading}
            style={styles.registerButton}
          />

          <View style={styles.agreementContainer}>
            <Text style={styles.agreementText}>
              注册即表示您同意我们的
              <Text 
                style={styles.agreementLink}
                onPress={() => navigation.navigate('TermsOfService')}
              >
                用户协议
              </Text>
              和
              <Text 
                style={styles.agreementLink}
                onPress={() => navigation.navigate('PrivacyPolicy')}
              >
                隐私政策
              </Text>
            </Text>
          </View>

          <Button
            title="已有账号？立即登录"
            onPress={() => navigation.navigate('Login')}
            variant="text"
            style={styles.loginButton}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background.secondary,
    padding: SPACING.lg,
  },
  header: {
    alignItems: 'center',
    marginTop: 60,
    marginBottom: SPACING.xl,
  },
  title: {
    fontSize: FONT_SIZES.xxxl,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: SPACING.sm,
  },
  subtitle: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text.secondary,
  },
  userTypeContainer: {
    marginBottom: SPACING.xl,
  },
  label: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    marginBottom: SPACING.md,
    color: COLORS.text.primary,
  },
  userTypeButtons: {
    flexDirection: 'column',
    gap: SPACING.md,
  },
  userTypeButton: {
    backgroundColor: COLORS.background.primary,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 2,
    borderColor: COLORS.border.light,
    alignItems: 'center',
  },
  userTypeButtonActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary + '20',
  },
  userTypeButtonText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
  },
  userTypeButtonTextActive: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  form: {
    marginBottom: SPACING.xxxl,
  },
  registerButton: {
    marginTop: SPACING.md,
  },
  loginButton: {
    marginTop: SPACING.lg,
  },
  lawyerSection: {
    marginTop: SPACING.lg,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text.primary,
    marginBottom: SPACING.md,
  },
  specialtiesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: SPACING.sm,
  },
  specialtyTag: {
    backgroundColor: COLORS.background.primary,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.round,
    marginRight: SPACING.sm,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border.light,
  },
  specialtyTagActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  specialtyText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
  },
  specialtyTextActive: {
    color: COLORS.background.primary,
    fontWeight: '600',
  },
  bioInput: {
    minHeight: 80,
  },
  errorText: {
    color: COLORS.error,
    fontSize: FONT_SIZES.sm,
    marginBottom: SPACING.sm,
  },
  sectionSubtitle: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    marginBottom: SPACING.md,
    lineHeight: 20,
  },
  attachmentButtons: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  attachmentButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background.primary,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.sm,
    gap: SPACING.sm,
  },
  attachmentButtonText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.primary,
    fontWeight: '600',
  },
  attachmentsList: {
    marginTop: SPACING.md,
  },
  attachmentsTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.text.primary,
    marginBottom: SPACING.sm,
  },
  attachmentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.background.secondary,
    borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  attachmentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: SPACING.sm,
  },
  attachmentName: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.primary,
    flex: 1,
  },
  removeButton: {
    padding: SPACING.xs,
  },
  agreementContainer: {
    marginTop: SPACING.lg,
    marginBottom: SPACING.md,
    paddingHorizontal: SPACING.sm,
  },
  agreementText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  agreementLink: {
    color: COLORS.primary,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
});
