import React, { useState, useEffect } from 'react';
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
import { Button, Input, CodeInput } from '../../components/common';
import { COLORS, FONT_SIZES, SPACING } from '../../constants';
import { NavigationProps } from '../../types';
import { useAuth } from '../../contexts/AuthContext';

export default function VerifyResetCodeScreen({ navigation, route }: NavigationProps<'VerifyResetCode'>) {
  const { email } = route.params;
  const { sendResetCode, verifyResetCode } = useAuth();
  const [verificationCode, setVerificationCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(300); // 5分钟倒计时
  const [canResend, setCanResend] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          setCanResend(true);
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleVerifyCode = async () => {
    if (!verificationCode) {
      Alert.alert('错误', '请输入验证码');
      return;
    }

    if (verificationCode.length !== 6) {
      Alert.alert('错误', '验证码应为6位数字');
      return;
    }

    setLoading(true);
    try {
      const isValid = await verifyResetCode(email, verificationCode);
      
      if (isValid) {
        navigation.navigate('ResetPassword', { email, verificationCode });
      } else {
        Alert.alert('验证失败', '验证码错误或已过期，请重新输入');
      }
    } catch (error) {
      Alert.alert('验证失败', '验证码验证失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (!canResend) return;

    setLoading(true);
    try {
      await sendResetCode(email);
      
      Alert.alert('验证码已重新发送', `新的验证码已发送到 ${email}`);
      setCountdown(300);
      setCanResend(false);
      
      // 重新启动倒计时
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            setCanResend(true);
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (error) {
      Alert.alert('发送失败', '验证码重新发送失败，请重试');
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
        <Text style={styles.headerTitle}>验证邮箱</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Ionicons name="mail-open-outline" size={64} color={COLORS.primary} />
        </View>

        <Text style={styles.title}>输入验证码</Text>
        <Text style={styles.description}>
          我们已向 {email} 发送了6位验证码，请查收邮件并输入验证码。
        </Text>

        <View style={styles.form}>
          <CodeInput
            length={6}
            value={verificationCode}
            onChangeText={setVerificationCode}
            onComplete={(code) => {
              // 自动验证当验证码输入完成时
              if (code.length === 6) {
                handleVerifyCode();
              }
            }}
            error={false}
            disabled={loading}
          />

          <View style={styles.timerContainer}>
            <Text style={styles.timerText}>
              {countdown > 0 ? `验证码将在 ${formatTime(countdown)} 后过期` : '验证码已过期'}
            </Text>
          </View>

          <Button
            title={loading ? '验证中...' : '验证并继续'}
            onPress={handleVerifyCode}
            loading={loading}
            disabled={!verificationCode || verificationCode.length !== 6}
            style={styles.verifyButton}
          />

          <TouchableOpacity
            style={[styles.resendButton, !canResend && styles.resendButtonDisabled]}
            onPress={handleResendCode}
            disabled={!canResend || loading}
          >
            <Text style={[styles.resendButtonText, !canResend && styles.resendButtonTextDisabled]}>
              {canResend ? '重新发送验证码' : `重新发送 (${formatTime(countdown)})`}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.backToLogin}
            onPress={() => navigation.navigate('Login')}
          >
            <Text style={styles.backToLoginText}>返回登录</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.helpContainer}>
          <Text style={styles.helpText}>💡 提示：</Text>
          <Text style={styles.helpText}>• 请检查邮箱垃圾箱</Text>
          <Text style={styles.helpText}>• 验证码为6位数字</Text>
          <Text style={styles.helpText}>• 验证码5分钟内有效</Text>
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
  codeInput: {
    marginBottom: SPACING.md,
    textAlign: 'center',
    fontSize: FONT_SIZES.lg,
    letterSpacing: 2,
  },
  timerContainer: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  timerText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
  },
  verifyButton: {
    marginBottom: SPACING.md,
  },
  resendButton: {
    alignItems: 'center',
    paddingVertical: SPACING.md,
    marginBottom: SPACING.lg,
  },
  resendButtonDisabled: {
    opacity: 0.5,
  },
  resendButtonText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.primary,
    fontWeight: '600',
  },
  resendButtonTextDisabled: {
    color: COLORS.text.secondary,
  },
  backToLogin: {
    alignItems: 'center',
    paddingVertical: SPACING.md,
  },
  backToLoginText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text.secondary,
  },
  helpContainer: {
    marginTop: SPACING.xl,
    padding: SPACING.md,
    backgroundColor: COLORS.background.secondary,
    borderRadius: SPACING.md,
  },
  helpText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    marginBottom: SPACING.xs,
  },
});
