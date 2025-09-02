import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { Button, Input, PasswordStrengthIndicator } from '../../components/common';
import { COLORS, FONT_SIZES, SPACING } from '../../constants';
import { NavigationProps } from '../../types';
import { useAuth } from '../../contexts/AuthContext';

export default function ResetPasswordScreen({ navigation, route }: NavigationProps<'ResetPassword'>) {
  const { email, verificationCode } = route.params;
  const { resetPassword } = useAuth();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const validatePassword = (password: string) => {
    if (password.length < 8) {
      return '密码长度至少8位';
    }
    if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)) {
      return '密码必须包含大小写字母和数字';
    }
    return null;
  };

  const handleResetPassword = async () => {
    if (!newPassword || !confirmPassword) {
      Alert.alert('错误', '请填写新密码和确认密码');
      return;
    }

    const passwordError = validatePassword(newPassword);
    if (passwordError) {
      Alert.alert('密码格式错误', passwordError);
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert('错误', '两次输入的密码不一致');
      return;
    }

    setLoading(true);
    try {
      await resetPassword(email, verificationCode, newPassword);
      
      Alert.alert(
        '密码重置成功',
        '您的密码已成功重置，请使用新密码登录。',
        [
          {
            text: '立即登录',
            onPress: () => navigation.navigate('Login')
          }
        ]
      );
    } catch (error) {
      Alert.alert('重置失败', error instanceof Error ? error.message : '密码重置失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar style="dark" />
      
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>重置密码</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Ionicons name="lock-closed-outline" size={64} color={COLORS.primary} />
        </View>

        <Text style={styles.title}>设置新密码</Text>
        <Text style={styles.description}>
          为 {email} 设置新密码，请确保密码安全性。
        </Text>

        <View style={styles.form}>
          <Input
            placeholder="请输入新密码"
            value={newPassword}
            onChangeText={setNewPassword}
            secureTextEntry
            leftIcon="lock-closed-outline"
          />
          
          <PasswordStrengthIndicator 
            password={newPassword}
            showRequirements={true}
          />

          <Input
            placeholder="请确认新密码"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry={!showConfirmPassword}
            leftIcon="lock-closed-outline"
            rightIcon={showConfirmPassword ? "eye-off-outline" : "eye-outline"}
            onRightIconPress={() => setShowConfirmPassword(!showConfirmPassword)}
            style={styles.passwordInput}
          />

          <View style={styles.passwordRequirements}>
            <Text style={styles.requirementsTitle}>密码要求：</Text>
            <View style={styles.requirementItem}>
              <Ionicons 
                name={newPassword.length >= 8 ? "checkmark-circle" : "ellipse-outline"} 
                size={16} 
                color={newPassword.length >= 8 ? COLORS.success : COLORS.text.secondary} 
              />
              <Text style={[
                styles.requirementText,
                newPassword.length >= 8 && styles.requirementMet
              ]}>
                至少8位字符
              </Text>
            </View>
            <View style={styles.requirementItem}>
              <Ionicons 
                name={/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(newPassword) ? "checkmark-circle" : "ellipse-outline"} 
                size={16} 
                color={/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(newPassword) ? COLORS.success : COLORS.text.secondary} 
              />
              <Text style={[
                styles.requirementText,
                /(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(newPassword) && styles.requirementMet
              ]}>
                包含大小写字母和数字
              </Text>
            </View>
            <View style={styles.requirementItem}>
              <Ionicons 
                name={newPassword && confirmPassword && newPassword === confirmPassword ? "checkmark-circle" : "ellipse-outline"} 
                size={16} 
                color={newPassword && confirmPassword && newPassword === confirmPassword ? COLORS.success : COLORS.text.secondary} 
              />
              <Text style={[
                styles.requirementText,
                newPassword && confirmPassword && newPassword === confirmPassword && styles.requirementMet
              ]}>
                两次密码输入一致
              </Text>
            </View>
          </View>

          <Button
            title={loading ? '重置中...' : '重置密码'}
            onPress={handleResetPassword}
            loading={loading}
            disabled={!newPassword || !confirmPassword || newPassword !== confirmPassword}
            style={styles.resetButton}
          />

          <TouchableOpacity
            style={styles.backToLogin}
            onPress={() => navigation.navigate('Login')}
          >
            <Text style={styles.backToLoginText}>返回登录</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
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
    paddingTop: 50,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  backButton: {
    marginRight: SPACING.md,
  },
  headerTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text.primary,
  },
  content: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
    justifyContent: 'center',
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  title: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.text.primary,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  description: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text.secondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: SPACING.xl,
  },
  form: {
    width: '100%',
  },
  passwordInput: {
    marginBottom: SPACING.md,
  },
  passwordRequirements: {
    backgroundColor: COLORS.background.secondary,
    padding: SPACING.md,
    borderRadius: SPACING.md,
    marginBottom: SPACING.lg,
  },
  requirementsTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.text.primary,
    marginBottom: SPACING.sm,
  },
  requirementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  requirementText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    marginLeft: SPACING.sm,
  },
  requirementMet: {
    color: COLORS.success,
  },
  resetButton: {
    marginBottom: SPACING.lg,
  },
  backToLogin: {
    alignItems: 'center',
    paddingVertical: SPACING.md,
  },
  backToLoginText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text.secondary,
  },
});
