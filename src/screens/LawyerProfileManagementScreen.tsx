import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS, LAWYER_SPECIALTIES } from '../constants';
import { useAuth } from '../contexts/AuthContext';
import { lawyerService } from '../services/api';
import { LawyerProfile, NavigationProps } from '../types';
import { formatPhoneNumber, isValidPhone, isValidEmail } from '../utils';

export default function LawyerProfileManagementScreen({ navigation }: NavigationProps<'LawyerProfileManagement'>) {
  const { user, updateProfile } = useAuth();
  const [profile, setProfile] = useState<Partial<LawyerProfile>>({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<{[key: string]: string}>({});

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      if (user?.id) {
        const lawyerProfile = await lawyerService.getLawyerById(user.id);
        if (lawyerProfile) {
          setProfile(lawyerProfile);
        }
      }
    } catch (error) {
      console.error('Load profile error:', error);
      // 如果没有找到律师档案，使用用户基本信息初始化
      setProfile({
        name: user?.name || '',
        email: user?.email || '',
        phone: user?.phone || '',
        specialties: [],
        experience: 0,
        hourlyRate: 300,
        bio: '',
        education: '',
        firm: '',
        location: {
          city: '',
          district: '',
          address: '',
        },
        verified: false,
        availableHours: {},
      });
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const newErrors: {[key: string]: string} = {};

    if (!profile.name?.trim()) {
      newErrors.name = '请输入姓名';
    }

    if (!profile.email?.trim()) {
      newErrors.email = '请输入邮箱';
    } else if (!isValidEmail(profile.email)) {
      newErrors.email = '请输入有效的邮箱地址';
    }

    if (!profile.phone?.trim()) {
      newErrors.phone = '请输入手机号';
    } else if (!isValidPhone(profile.phone)) {
      newErrors.phone = '请输入有效的手机号';
    }

    if (!profile.licenseNumber?.trim()) {
      newErrors.licenseNumber = '请输入执业证号';
    }

    if (!profile.firm?.trim()) {
      newErrors.firm = '请输入律师事务所';
    }

    if (!profile.specialties?.length) {
      newErrors.specialties = '请选择至少一个专业领域';
    }

    if (!profile.experience || profile.experience < 0) {
      newErrors.experience = '请输入有效的执业年限';
    }

    if (!profile.hourlyRate || profile.hourlyRate < 100) {
      newErrors.hourlyRate = '请输入有效的咨询费用（最低100元/小时）';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      return;
    }

    setSaving(true);
    try {
      const updatedProfile = await lawyerService.updateLawyerProfile(user?.id || '', profile);
      await updateProfile(updatedProfile);
      Alert.alert('成功', '档案已更新');
      navigation.goBack();
    } catch (error) {
      Alert.alert('错误', '更新档案失败，请重试');
      console.error('Save profile error:', error);
    } finally {
      setSaving(false);
    }
  };

  const updateField = (field: string, value: any) => {
    setProfile(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const updateLocationField = (field: string, value: string) => {
    setProfile(prev => ({
      ...prev,
      location: {
        ...prev.location,
        [field]: value,
      } as any,
    }));
  };

  const toggleSpecialty = (specialty: string) => {
    const currentSpecialties = profile.specialties || [];
    const updatedSpecialties = currentSpecialties.includes(specialty)
      ? currentSpecialties.filter(s => s !== specialty)
      : [...currentSpecialties, specialty];
    
    updateField('specialties', updatedSpecialties);
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <LoadingSpinner text="加载档案中..." />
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
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>档案管理</Text>
      </View>

      <Card style={styles.section}>
        <Text style={styles.sectionTitle}>基本信息</Text>
        
        <Input
          label="姓名"
          placeholder="请输入姓名"
          value={profile.name || ''}
          onChangeText={(value) => updateField('name', value)}
          error={errors.name}
        />

        <Input
          label="邮箱"
          placeholder="请输入邮箱"
          value={profile.email || ''}
          onChangeText={(value) => updateField('email', value)}
          keyboardType="email-address"
          autoCapitalize="none"
          error={errors.email}
        />

        <Input
          label="手机号"
          placeholder="请输入手机号"
          value={profile.phone || ''}
          onChangeText={(value) => updateField('phone', value)}
          keyboardType="phone-pad"
          error={errors.phone}
        />

        <Input
          label="执业证号"
          placeholder="请输入执业证号"
          value={profile.licenseNumber || ''}
          onChangeText={(value) => updateField('licenseNumber', value)}
          error={errors.licenseNumber}
        />
      </Card>

      <Card style={styles.section}>
        <Text style={styles.sectionTitle}>执业信息</Text>
        
        <Input
          label="律师事务所"
          placeholder="请输入律师事务所名称"
          value={profile.firm || ''}
          onChangeText={(value) => updateField('firm', value)}
          error={errors.firm}
        />

        <Input
          label="执业年限"
          placeholder="请输入执业年限"
          value={profile.experience?.toString() || ''}
          onChangeText={(value) => updateField('experience', parseInt(value) || 0)}
          keyboardType="numeric"
          error={errors.experience}
        />

        <Input
          label="咨询费用（元/小时）"
          placeholder="请输入咨询费用"
          value={profile.hourlyRate?.toString() || ''}
          onChangeText={(value) => updateField('hourlyRate', parseInt(value) || 0)}
          keyboardType="numeric"
          error={errors.hourlyRate}
        />

        <Input
          label="教育背景"
          placeholder="请输入教育背景"
          value={profile.education || ''}
          onChangeText={(value) => updateField('education', value)}
          multiline
        />
      </Card>

      <Card style={styles.section}>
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
                profile.specialties?.includes(specialty) && styles.specialtyTagActive
              ]}
              onPress={() => toggleSpecialty(specialty)}
            >
              <Text style={[
                styles.specialtyText,
                profile.specialties?.includes(specialty) && styles.specialtyTextActive
              ]}>
                {specialty}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </Card>

      <Card style={styles.section}>
        <Text style={styles.sectionTitle}>办公地址</Text>
        
        <Input
          label="城市"
          placeholder="请输入城市"
          value={profile.location?.city || ''}
          onChangeText={(value) => updateLocationField('city', value)}
        />

        <Input
          label="区域"
          placeholder="请输入区域"
          value={profile.location?.district || ''}
          onChangeText={(value) => updateLocationField('district', value)}
        />

        <Input
          label="详细地址"
          placeholder="请输入详细地址"
          value={profile.location?.address || ''}
          onChangeText={(value) => updateLocationField('address', value)}
          multiline
        />
      </Card>

      <Card style={styles.section}>
        <Text style={styles.sectionTitle}>个人简介</Text>
        
        <Input
          placeholder="请介绍您的专业背景和执业经验..."
          value={profile.bio || ''}
          onChangeText={(value) => updateField('bio', value)}
          multiline
          style={styles.bioInput}
        />
      </Card>

      <View style={styles.actionButtons}>
        <Button
          title="保存档案"
          onPress={handleSave}
          loading={saving}
          style={styles.saveButton}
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
    backgroundColor: COLORS.white,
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
    marginTop: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text.primary,
    marginBottom: SPACING.md,
  },
  specialtiesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: SPACING.sm,
  },
  specialtyTag: {
    backgroundColor: COLORS.background.secondary,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.round,
    marginRight: SPACING.sm,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.gray.medium,
  },
  specialtyTagActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  specialtyText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.gray.dark,
  },
  specialtyTextActive: {
    color: COLORS.white,
  },
  bioInput: {
    minHeight: 100,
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
  saveButton: {
    marginTop: SPACING.md,
  },
});
